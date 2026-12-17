import { describe, expect, it, vi } from "vitest";
import { botName, getHudsonHustleMapByConfigId, hudsonHustleReleasedConfigs } from "@hudson-hustle/game-data";
import { MemoryRoomRepository } from "../src/persistence/memory-room-repository";
import { chooseBotAction, type BotDecisionContext, type GameAction } from "@hudson-hustle/game-core";
import { RoomService, type RoomUpdate } from "../src/room-service";

describe("RoomService", () => {

  it("gives the server each seat's private state without client credentials", async () => {
    const service = new RoomService(new MemoryRoomRepository(), hudsonHustleReleasedConfigs);
    const created = await service.createRoom({
      hostName: "Ava",
      playerCount: 2,
      configId: "v0.5-river-crossings",
      turnTimeLimitSeconds: 0
    });
    const joined = await service.joinRoom(created.roomCode, { playerName: "Beau" });
    expect(await service.getPrivateStates(created.roomCode)).toEqual([]);

    await service.setReady(created.roomCode, { seatId: created.seatId, playerSecret: created.playerSecret }, true);
    await service.setReady(created.roomCode, { seatId: joined.seatId, playerSecret: joined.playerSecret }, true);
    await service.startRoom(created.roomCode, { playerSecret: created.playerSecret });

    const states = await service.getPrivateStates(created.roomCode);
    expect(states.map((state) => [state.seatId, state.playerId])).toEqual([
      ["seat-1", "player-1"],
      ["seat-2", "player-2"]
    ]);
    const guest = await service.getSnapshot(created.roomCode, { seatId: joined.seatId, playerSecret: joined.playerSecret });
    expect(states[1]).toEqual(guest.privateState);
  });

  it("rejects malformed and client-forbidden game actions", async () => {
    const service = new RoomService(new MemoryRoomRepository(), hudsonHustleReleasedConfigs);
    const created = await service.createRoom({
      hostName: "Ava",
      playerCount: 2,
      configId: "v0.5-river-crossings",
      turnTimeLimitSeconds: 0
    });
    const joined = await service.joinRoom(created.roomCode, { playerName: "Beau" });
    const hostAuth = { seatId: created.seatId, playerSecret: created.playerSecret };
    const guestAuth = { seatId: joined.seatId, playerSecret: joined.playerSecret };
    await service.setReady(created.roomCode, hostAuth, true);
    await service.setReady(created.roomCode, guestAuth, true);
    const started = await service.startRoom(created.roomCode, { playerSecret: created.playerSecret });

    const send = (auth: typeof hostAuth, action: unknown) =>
      service.applyAction(created.roomCode, auth, { roomCode: created.roomCode, ...auth, action } as never);

    await send(hostAuth, {
      type: "select_initial_tickets",
      keptTicketIds: started.snapshot.privateState?.pendingTickets.slice(0, 2).map((ticket) => ticket.id) ?? []
    });
    const guestSnapshot = await service.getSnapshot(created.roomCode, guestAuth);
    const main = await send(guestAuth, {
      type: "select_initial_tickets",
      keptTicketIds: guestSnapshot.privateState?.pendingTickets.slice(0, 2).map((ticket) => ticket.id) ?? []
    });
    expect(main.game?.phase).toBe("main");
    const handBefore = (await service.getSnapshot(created.roomCode, hostAuth)).privateState?.hand.length;

    await expect(send(hostAuth, { type: "draw_card", source: "bogus", marketIndex: 0 })).rejects.toMatchObject({ statusCode: 400 });
    await expect(send(hostAuth, { type: "teleport" })).rejects.toMatchObject({ statusCode: 400 });
    await expect(send(hostAuth, undefined)).rejects.toMatchObject({ statusCode: 400 });
    await expect(send(hostAuth, { type: "advance_turn" })).rejects.toThrow(/not ready to advance/);

    await send(hostAuth, { type: "draw_tickets" });
    await expect(send(hostAuth, { type: "cancel_ticket_draw" })).rejects.toMatchObject({ statusCode: 400 });

    const after = await service.getSnapshot(created.roomCode, hostAuth);
    expect(after.game?.phase).toBe("ticketChoice");
    expect(after.privateState?.hand.length).toBe(handBefore);
  });

  it("rejects malformed room creation requests", async () => {
    const service = new RoomService(new MemoryRoomRepository(), hudsonHustleReleasedConfigs);
    const valid = { hostName: "Ava", playerCount: 2, configId: "v0.5-river-crossings", turnTimeLimitSeconds: 0 };
    const create = (overrides: Record<string, unknown>) => service.createRoom({ ...valid, ...overrides } as never);

    await expect(service.createRoom(undefined as never)).rejects.toMatchObject({ statusCode: 400 });
    await expect(create({ hostName: undefined })).rejects.toMatchObject({ statusCode: 400 });
    await expect(create({ hostName: "x".repeat(200) })).rejects.toMatchObject({ statusCode: 400 });
    await expect(create({ playerCount: 2.5 })).rejects.toMatchObject({ statusCode: 400 });
    await expect(create({ turnTimeLimitSeconds: 1.5 })).rejects.toMatchObject({ statusCode: 400 });
    await expect(create({ turnTimeLimitSeconds: 999999 })).rejects.toMatchObject({ statusCode: 400 });
    await expect(create({ botSeatIds: "seat-2" })).rejects.toMatchObject({ statusCode: 400 });
    await expect(create({})).resolves.toMatchObject({ seatId: "seat-1" });
  });
  it("creates, joins, starts, and projects a multiplayer room", async () => {
    const service = new RoomService(new MemoryRoomRepository(), hudsonHustleReleasedConfigs);

    const created = await service.createRoom({
      hostName: "Ava",
      playerCount: 2,
      configId: "v0.5-river-crossings",
      turnTimeLimitSeconds: 0
    });

    const joined = await service.joinRoom(created.roomCode, {
      playerName: "Beau"
    });

    await service.setReady(created.roomCode, { seatId: created.seatId, playerSecret: created.playerSecret }, true);
    await service.setReady(created.roomCode, { seatId: joined.seatId, playerSecret: joined.playerSecret }, true);

    const started = await service.startRoom(created.roomCode, { playerSecret: created.playerSecret });

    expect(started.snapshot.room.status).toBe("active");
    expect(started.snapshot.game?.players).toHaveLength(2);
    expect(started.snapshot.privateState?.hand).toHaveLength(4);
  });

  it("creates a mixed room with bot seats through normal room creation", async () => {
    const service = new RoomService(new MemoryRoomRepository(), hudsonHustleReleasedConfigs);

    const created = await service.createRoom({
      hostName: "Ava",
      playerCount: 4,
      configId: "v0.5-river-crossings",
      turnTimeLimitSeconds: 0,
      botSeatIds: ["seat-2", "seat-4"]
    });

    expect(created.snapshot.room.seats[0]).toMatchObject({
      seatId: "seat-1",
      playerName: "Ava",
      controllerType: "human"
    });
    expect(created.snapshot.room.seats[1]).toMatchObject({
      seatId: "seat-2",
      playerName: "Henry Hudson",
      controllerType: "bot",
      ready: true,
      connected: true
    });
    expect(created.snapshot.room.seats[2]).toMatchObject({
      seatId: "seat-3",
      playerName: null,
      controllerType: "human"
    });
    expect(created.snapshot.room.seats[3]).toMatchObject({
      seatId: "seat-4",
      playerName: "Nellie Bly",
      controllerType: "bot",
      ready: true,
      connected: true
    });
  });

  it("starts a full mixed room using bot seats without bypassing the normal lifecycle", async () => {
    const service = new RoomService(new MemoryRoomRepository(), hudsonHustleReleasedConfigs);

    const created = await service.createRoom({
      hostName: "Ava",
      playerCount: 2,
      configId: "v0.5-river-crossings",
      turnTimeLimitSeconds: 0,
      botSeatIds: ["seat-2"]
    });

    await service.setReady(created.roomCode, { seatId: created.seatId, playerSecret: created.playerSecret }, true);
    const started = await service.startRoom(created.roomCode, { playerSecret: created.playerSecret });

    expect(started.snapshot.room.status).toBe("active");
    expect(started.snapshot.room.seats[1]).toMatchObject({
      seatId: "seat-2",
      controllerType: "bot"
    });
    expect(started.snapshot.game?.players).toHaveLength(2);
  });

  it("supports reconnect with roomCode + seatId + playerSecret", async () => {
    const service = new RoomService(new MemoryRoomRepository(), hudsonHustleReleasedConfigs);
    const created = await service.createRoom({
      hostName: "Ava",
      playerCount: 2,
      configId: "v0.5-river-crossings",
      turnTimeLimitSeconds: 30
    });

    const rejoined = await service.rejoinRoom(created.roomCode, {
      seatId: created.seatId,
      playerSecret: created.playerSecret
    });

    expect(rejoined.snapshot.room.roomCode).toBe(created.roomCode);
    expect(rejoined.snapshot.room.seats[0]?.playerName).toBe("Ava");
  });

  it("rejects an unknown room code and invalid credentials with explicit status codes", async () => {
    const service = new RoomService(new MemoryRoomRepository(), hudsonHustleReleasedConfigs);
    const created = await service.createRoom({
      hostName: "Ava",
      playerCount: 2,
      configId: "v0.5-river-crossings",
      turnTimeLimitSeconds: 0
    });

    await expect(
      service.getSnapshot("NOPE00", {
        seatId: created.seatId,
        playerSecret: created.playerSecret
      })
    ).rejects.toMatchObject({ statusCode: 404 });

    await expect(
      service.rejoinRoom(created.roomCode, {
        seatId: created.seatId,
        playerSecret: "wrong-secret"
      })
    ).rejects.toMatchObject({ statusCode: 403 });
  });

  it("only marks a seat connected after websocket subscription, not HTTP rejoin alone", async () => {
    const service = new RoomService(new MemoryRoomRepository(), hudsonHustleReleasedConfigs);
    const created = await service.createRoom({
      hostName: "Ava",
      playerCount: 2,
      configId: "v0.5-river-crossings",
      turnTimeLimitSeconds: 0
    });

    const rejoined = await service.rejoinRoom(created.roomCode, {
      seatId: created.seatId,
      playerSecret: created.playerSecret
    });
    expect(rejoined.snapshot.room.seats[0]?.connected).toBe(false);

    const connected = await service.connectSeat(created.roomCode, {
      seatId: created.seatId,
      playerSecret: created.playerSecret
    });
    expect(connected.room.seats[0]?.connected).toBe(true);
  });

  it("rejects a preferred seat that is already occupied", async () => {
    const service = new RoomService(new MemoryRoomRepository(), hudsonHustleReleasedConfigs);
    const created = await service.createRoom({
      hostName: "Ava",
      playerCount: 2,
      configId: "v0.5-river-crossings",
      turnTimeLimitSeconds: 0
    });
    await service.joinRoom(created.roomCode, {
      playerName: "Beau",
      preferredSeatId: "seat-2"
    });

    await expect(
      service.joinRoom(created.roomCode, {
        playerName: "Casey",
        preferredSeatId: "seat-2"
      })
    ).rejects.toMatchObject({ statusCode: 409, code: "seat_taken" });
  });

  it("vacates a lobby seat and transfers host before another player joins", async () => {
    const service = new RoomService(new MemoryRoomRepository(), hudsonHustleReleasedConfigs);
    const created = await service.createRoom({
      hostName: "Ava",
      playerCount: 3,
      configId: "v0.5-river-crossings",
      turnTimeLimitSeconds: 0
    });
    const joined = await service.joinRoom(created.roomCode, {
      playerName: "Beau",
      preferredSeatId: "seat-2"
    });

    await service.leaveRoom(created.roomCode, {
      seatId: created.seatId,
      playerSecret: created.playerSecret
    });

    const snapshotAfterLeave = await service.getSnapshot(created.roomCode, {
      seatId: joined.seatId,
      playerSecret: joined.playerSecret
    });
    expect(snapshotAfterLeave.room.hostSeatId).toBe("seat-2");
    expect(snapshotAfterLeave.room.seats[0]).toMatchObject({
      seatId: "seat-1",
      playerName: null,
      isHost: false
    });
    expect(snapshotAfterLeave.room.seats[1]).toMatchObject({
      seatId: "seat-2",
      playerName: "Beau",
      isHost: true
    });

    const replacement = await service.joinRoom(created.roomCode, {
      playerName: "Casey",
      preferredSeatId: "seat-1"
    });
    expect(replacement.snapshot.room.seats[0]).toMatchObject({
      seatId: "seat-1",
      playerName: "Casey",
      isHost: false
    });
  });

  it("reassigns host to the next player who joins an otherwise empty lobby", async () => {
    const service = new RoomService(new MemoryRoomRepository(), hudsonHustleReleasedConfigs);
    const created = await service.createRoom({
      hostName: "Ava",
      playerCount: 3,
      configId: "v0.5-river-crossings",
      turnTimeLimitSeconds: 0
    });

    await service.leaveRoom(created.roomCode, {
      seatId: created.seatId,
      playerSecret: created.playerSecret
    });

    const joined = await service.joinRoom(created.roomCode, {
      playerName: "Beau",
      preferredSeatId: "seat-2"
    });

    expect(joined.snapshot.room.hostSeatId).toBe("seat-2");
    expect(joined.snapshot.room.seats[0]).toMatchObject({
      seatId: "seat-1",
      playerName: null,
      isHost: false
    });
    expect(joined.snapshot.room.seats[1]).toMatchObject({
      seatId: "seat-2",
      playerName: "Beau",
      isHost: true
    });
  });

  it("does not transfer host privileges to a bot seat when the host leaves the lobby", async () => {
    const service = new RoomService(new MemoryRoomRepository(), hudsonHustleReleasedConfigs);
    const created = await service.createRoom({
      hostName: "Ava",
      playerCount: 3,
      configId: "v0.5-river-crossings",
      turnTimeLimitSeconds: 0,
      botSeatIds: ["seat-2"]
    });

    await service.leaveRoom(created.roomCode, {
      seatId: created.seatId,
      playerSecret: created.playerSecret
    });

    const replacement = await service.joinRoom(created.roomCode, {
      playerName: "Beau",
      preferredSeatId: "seat-3"
    });

    expect(replacement.snapshot.room.hostSeatId).toBe("seat-3");
    expect(replacement.snapshot.room.seats[1]).toMatchObject({
      seatId: "seat-2",
      controllerType: "bot",
      isHost: false
    });
    expect(replacement.snapshot.room.seats[2]).toMatchObject({
      seatId: "seat-3",
      playerName: "Beau",
      isHost: true
    });
  });

  it("can represent a server-owned bot seat without a player secret in the authoritative room model", async () => {
    const service = new RoomService(new MemoryRoomRepository(), hudsonHustleReleasedConfigs);
    const created = await service.createRoom({
      hostName: "Ava",
      playerCount: 2,
      configId: "v0.5-river-crossings",
      turnTimeLimitSeconds: 0
    });

    const botAssigned = await service.assignBotSeat(created.roomCode, "seat-2", "Bot West");

    expect(botAssigned.room.seats[1]).toMatchObject({
      seatId: "seat-2",
      playerName: "Bot West",
      controllerType: "bot",
      ready: true,
      connected: true
    });

    const room = (service as any).rooms.get(created.roomCode);
    expect(room.seats[1]?.playerSecret).toBeNull();
    expect(room.seats[1]?.controllerState).toEqual({
      ownership: "server",
      controllerKey: "internal:bot",
      difficulty: "standard"
    });

    await expect(
      service.rejoinRoom(created.roomCode, {
        seatId: "seat-2",
        playerSecret: "fake-secret"
      })
    ).rejects.toMatchObject({ statusCode: 403, code: "invalid_credentials" });
  });

  it("allows a human host to start a room that includes a server-owned bot seat", async () => {
    const service = new RoomService(new MemoryRoomRepository(), hudsonHustleReleasedConfigs);
    const created = await service.createRoom({
      hostName: "Ava",
      playerCount: 2,
      configId: "v0.5-river-crossings",
      turnTimeLimitSeconds: 0
    });

    await service.assignBotSeat(created.roomCode, "seat-2", "Bot West");
    await service.setReady(created.roomCode, { seatId: created.seatId, playerSecret: created.playerSecret }, true);

    const started = await service.startRoom(created.roomCode, { playerSecret: created.playerSecret });

    expect(started.snapshot.room.status).toBe("active");
    expect(started.snapshot.game?.players).toHaveLength(2);
    expect(started.snapshot.room.seats[1]).toMatchObject({
      seatId: "seat-2",
      controllerType: "bot",
      playerName: "Bot West"
    });
  });

  it("keeps private snapshot isolation intact when a server-owned bot seat is present", async () => {
    const service = new RoomService(new MemoryRoomRepository(), hudsonHustleReleasedConfigs);
    const created = await service.createRoom({
      hostName: "Ava",
      playerCount: 2,
      configId: "v0.5-river-crossings",
      turnTimeLimitSeconds: 0
    });

    await service.assignBotSeat(created.roomCode, "seat-2", "Bot West");
    await service.setReady(created.roomCode, { seatId: created.seatId, playerSecret: created.playerSecret }, true);
    await service.startRoom(created.roomCode, { playerSecret: created.playerSecret });

    const publicSnapshot = await service.getSnapshot(created.roomCode);
    const hostSnapshot = await service.getSnapshot(created.roomCode, {
      seatId: created.seatId,
      playerSecret: created.playerSecret
    });

    expect(publicSnapshot.privateState).toBeNull();
    expect(hostSnapshot.privateState?.seatId).toBe(created.seatId);
    expect(hostSnapshot.privateState?.playerId).toBe(hostSnapshot.game?.players[0]?.id);

    const botPlayer = hostSnapshot.game?.players.find((player) => player.name === "Bot West");
    expect(botPlayer?.handCount).toBe(4);
    expect(botPlayer?.ticketCount).toBe(0);
    expect(botPlayer?.pendingTicketCount).toBe(4);
  });

  it("auto-confirms initial tickets for a server-owned bot seat through the normal action path", async () => {
    const service = new RoomService(new MemoryRoomRepository(), hudsonHustleReleasedConfigs);
    const created = await service.createRoom({
      hostName: "Ava",
      playerCount: 2,
      configId: "v0.5-river-crossings",
      turnTimeLimitSeconds: 0
    });

    await service.assignBotSeat(created.roomCode, "seat-2", "Bot West");
    await service.setReady(created.roomCode, { seatId: created.seatId, playerSecret: created.playerSecret }, true);
    const started = await service.startRoom(created.roomCode, { playerSecret: created.playerSecret });

    expect(started.snapshot.game?.phase).toBe("initialTickets");

    const afterHostSelection = await service.applyAction(
      created.roomCode,
      { seatId: created.seatId, playerSecret: created.playerSecret },
      {
        roomCode: created.roomCode,
        seatId: created.seatId,
        playerSecret: created.playerSecret,
        action: {
          type: "select_initial_tickets",
          keptTicketIds: started.snapshot.privateState?.pendingTickets.slice(0, 2).map((ticket) => ticket.id) ?? []
        }
      }
    );

    expect(afterHostSelection.game?.phase).toBe("main");
    expect(afterHostSelection.room.activeSeatId).toBe(created.seatId);

    const botPlayer = afterHostSelection.game?.players.find((player) => player.name === "Bot West");
    expect(botPlayer?.ticketCount).toBe(2);
    expect(botPlayer?.pendingTicketCount).toBe(0);
  });

  it("automatically completes a legal bot turn when the bot becomes the active seat", async () => {
    const service = new RoomService(new MemoryRoomRepository(), hudsonHustleReleasedConfigs);
    const created = await service.createRoom({
      hostName: "Ava",
      playerCount: 2,
      configId: "v0.5-river-crossings",
      turnTimeLimitSeconds: 0
    });

    await service.assignBotSeat(created.roomCode, "seat-2", "Bot West");
    await service.setReady(created.roomCode, { seatId: created.seatId, playerSecret: created.playerSecret }, true);
    const started = await service.startRoom(created.roomCode, { playerSecret: created.playerSecret });

    await service.applyAction(
      created.roomCode,
      { seatId: created.seatId, playerSecret: created.playerSecret },
      {
        roomCode: created.roomCode,
        seatId: created.seatId,
        playerSecret: created.playerSecret,
        action: {
          type: "select_initial_tickets",
          keptTicketIds: started.snapshot.privateState?.pendingTickets.slice(0, 2).map((ticket) => ticket.id) ?? []
        }
      }
    );

    await service.applyAction(
      created.roomCode,
      { seatId: created.seatId, playerSecret: created.playerSecret },
      {
        roomCode: created.roomCode,
        seatId: created.seatId,
        playerSecret: created.playerSecret,
        action: {
          type: "draw_card",
          source: "deck"
        }
      }
    );

    const beforeBotTurn = await service.getSnapshot(created.roomCode, {
      seatId: created.seatId,
      playerSecret: created.playerSecret
    });

    const afterBotTurn = await service.applyAction(
      created.roomCode,
      { seatId: created.seatId, playerSecret: created.playerSecret },
      {
        roomCode: created.roomCode,
        seatId: created.seatId,
        playerSecret: created.playerSecret,
        action: {
          type: "draw_card",
          source: "deck"
        }
      }
    );

    expect(afterBotTurn.room.activeSeatId).toBe(created.seatId);
    const botPlayer = afterBotTurn.game?.players.find((player) => player.name === "Bot West");
    const beforeBotPlayer = beforeBotTurn.game?.players.find((player) => player.name === "Bot West");
    expect(botPlayer).toBeTruthy();

    const visibleBotStateChanged =
      (afterBotTurn.game?.routeClaims.length ?? 0) !== (beforeBotTurn.game?.routeClaims.length ?? 0) ||
      (afterBotTurn.game?.stations.length ?? 0) !== (beforeBotTurn.game?.stations.length ?? 0) ||
      (afterBotTurn.game?.log.length ?? 0) !== (beforeBotTurn.game?.log.length ?? 0) ||
      (botPlayer?.handCount ?? 0) !== (beforeBotPlayer?.handCount ?? 0) ||
      (botPlayer?.ticketCount ?? 0) !== (beforeBotPlayer?.ticketCount ?? 0) ||
      (botPlayer?.pendingTicketCount ?? 0) !== (beforeBotPlayer?.pendingTicketCount ?? 0) ||
      (botPlayer?.stationsLeft ?? 0) !== (beforeBotPlayer?.stationsLeft ?? 0) ||
      (botPlayer?.trainsLeft ?? 0) !== (beforeBotPlayer?.trainsLeft ?? 0) ||
      (botPlayer?.score ?? 0) !== (beforeBotPlayer?.score ?? 0);

    expect(visibleBotStateChanged).toBe(true);
  });

  it("draws for a seat whose time runs out and ends its turn", async () => {
    vi.useFakeTimers();
    try {
      const repository = new MemoryRoomRepository();
      const service = new RoomService(repository, hudsonHustleReleasedConfigs);

      const created = await service.createRoom({
        hostName: "Ava",
        playerCount: 2,
        configId: "v0.5-river-crossings",
        turnTimeLimitSeconds: 15
      });
      const joined = await service.joinRoom(created.roomCode, {
        playerName: "Beau"
      });

      await service.setReady(created.roomCode, { seatId: created.seatId, playerSecret: created.playerSecret }, true);
      await service.setReady(created.roomCode, { seatId: joined.seatId, playerSecret: joined.playerSecret }, true);
      const started = await service.startRoom(created.roomCode, { playerSecret: created.playerSecret });

      await service.applyAction(
        created.roomCode,
        { seatId: created.seatId, playerSecret: created.playerSecret },
        {
          roomCode: created.roomCode,
          seatId: created.seatId,
          playerSecret: created.playerSecret,
          action: {
            type: "select_initial_tickets",
            keptTicketIds: started.snapshot.privateState?.pendingTickets.slice(0, 2).map((ticket) => ticket.id) ?? []
          }
        }
      );

      const guestSnapshot = await service.getSnapshot(created.roomCode, {
        seatId: joined.seatId,
        playerSecret: joined.playerSecret
      });
      await service.applyAction(
        created.roomCode,
        { seatId: joined.seatId, playerSecret: joined.playerSecret },
        {
          roomCode: created.roomCode,
          seatId: joined.seatId,
          playerSecret: joined.playerSecret,
          action: {
            type: "select_initial_tickets",
            keptTicketIds: guestSnapshot.privateState?.pendingTickets.slice(0, 2).map((ticket) => ticket.id) ?? []
          }
        }
      );

      await service.applyAction(
        created.roomCode,
        { seatId: created.seatId, playerSecret: created.playerSecret },
        {
          roomCode: created.roomCode,
          seatId: created.seatId,
          playerSecret: created.playerSecret,
          action: {
            type: "draw_card",
            source: "deck"
          }
        }
      );

      await vi.advanceTimersByTimeAsync(15_000);
      await vi.runAllTicks();

      // One card drawn by hand, one by the timer: the turn is over and the hand holds both.
      const after = await service.getSnapshot(created.roomCode, { seatId: created.seatId, playerSecret: created.playerSecret });
      expect(after.privateState?.hand).toHaveLength(6);
      expect(after.game?.turn.stage).toBe("idle");
      expect(after.game?.players[after.game.activePlayerIndex].id).not.toBe(after.privateState?.playerId);
    } finally {
      vi.useRealTimers();
    }
  });

  it("marks the room finished when the game ends", async () => {
    const repository = new MemoryRoomRepository();
    const service = new RoomService(repository, hudsonHustleReleasedConfigs);
    const created = await service.createRoom({
      hostName: "Ava",
      playerCount: 2,
      configId: "v0.5-river-crossings",
      turnTimeLimitSeconds: 0
    });
    const joined = await service.joinRoom(created.roomCode, {
      playerName: "Beau"
    });

    await service.setReady(created.roomCode, { seatId: created.seatId, playerSecret: created.playerSecret }, true);
    await service.setReady(created.roomCode, { seatId: joined.seatId, playerSecret: joined.playerSecret }, true);
    const started = await service.startRoom(created.roomCode, { playerSecret: created.playerSecret });

    await service.applyAction(
      created.roomCode,
      { seatId: created.seatId, playerSecret: created.playerSecret },
      {
        roomCode: created.roomCode,
        seatId: created.seatId,
        playerSecret: created.playerSecret,
        action: {
          type: "select_initial_tickets",
          keptTicketIds: started.snapshot.privateState?.pendingTickets.slice(0, 2).map((ticket) => ticket.id) ?? []
        }
      }
    );

    const guestSnapshot = await service.getSnapshot(created.roomCode, {
      seatId: joined.seatId,
      playerSecret: joined.playerSecret
    });
    await service.applyAction(
      created.roomCode,
      { seatId: joined.seatId, playerSecret: joined.playerSecret },
      {
        roomCode: created.roomCode,
        seatId: joined.seatId,
        playerSecret: joined.playerSecret,
        action: {
          type: "select_initial_tickets",
          keptTicketIds: guestSnapshot.privateState?.pendingTickets.slice(0, 2).map((ticket) => ticket.id) ?? []
        }
      }
    );

    const room = (service as any).rooms.get(created.roomCode);
    room.game.finalRoundRemaining = 0;
    room.game.turn.stage = "awaitingHandoff";

    await service.applyAction(
      created.roomCode,
      { seatId: created.seatId, playerSecret: created.playerSecret },
      {
        roomCode: created.roomCode,
        seatId: created.seatId,
        playerSecret: created.playerSecret,
        action: {
          type: "advance_turn"
        }
      }
    );

    const finished = await service.getSnapshot(created.roomCode, { seatId: created.seatId, playerSecret: created.playerSecret });
    expect(finished.room.status).toBe("finished");
    expect(finished.game?.phase).toBe("gameOver");
    expect(finished.game?.players.every((player) => player.endgame)).toBe(true);
  });

  it("starts a fresh game when a finished room is restarted", async () => {
    const repository = new MemoryRoomRepository();
    const service = new RoomService(repository, hudsonHustleReleasedConfigs);
    const created = await service.createRoom({
      hostName: "Ava",
      playerCount: 2,
      configId: "v0.5-river-crossings",
      turnTimeLimitSeconds: 0
    });
    const joined = await service.joinRoom(created.roomCode, {
      playerName: "Beau"
    });

    await service.setReady(created.roomCode, { seatId: created.seatId, playerSecret: created.playerSecret }, true);
    await service.setReady(created.roomCode, { seatId: joined.seatId, playerSecret: joined.playerSecret }, true);
    const started = await service.startRoom(created.roomCode, { playerSecret: created.playerSecret });

    await service.applyAction(
      created.roomCode,
      { seatId: created.seatId, playerSecret: created.playerSecret },
      {
        roomCode: created.roomCode,
        seatId: created.seatId,
        playerSecret: created.playerSecret,
        action: {
          type: "select_initial_tickets",
          keptTicketIds: started.snapshot.privateState?.pendingTickets.slice(0, 2).map((ticket) => ticket.id) ?? []
        }
      }
    );

    const guestSnapshot = await service.getSnapshot(created.roomCode, {
      seatId: joined.seatId,
      playerSecret: joined.playerSecret
    });
    await service.applyAction(
      created.roomCode,
      { seatId: joined.seatId, playerSecret: joined.playerSecret },
      {
        roomCode: created.roomCode,
        seatId: joined.seatId,
        playerSecret: joined.playerSecret,
        action: {
          type: "select_initial_tickets",
          keptTicketIds: guestSnapshot.privateState?.pendingTickets.slice(0, 2).map((ticket) => ticket.id) ?? []
        }
      }
    );

    const room = (service as any).rooms.get(created.roomCode);
    room.game.finalRoundRemaining = 0;
    room.game.turn.stage = "awaitingHandoff";

    await service.applyAction(
      created.roomCode,
      { seatId: created.seatId, playerSecret: created.playerSecret },
      {
        roomCode: created.roomCode,
        seatId: created.seatId,
        playerSecret: created.playerSecret,
        action: {
          type: "advance_turn"
        }
      }
    );
    const credentials = { seatId: created.seatId, playerSecret: created.playerSecret };
    expect((await service.getSnapshot(created.roomCode, credentials)).room.status).toBe("finished");

    await service.restartRoom(created.roomCode, { playerSecret: created.playerSecret });

    const restarted = await service.getSnapshot(created.roomCode, credentials);
    expect(restarted.room.status).toBe("active");
    expect(restarted.game?.phase).toBe("initialTickets");
    expect(restarted.game?.routeClaims).toEqual([]);
  });

  it("restores an active timer after reloading a timed room from persistence", async () => {
    const repository = new MemoryRoomRepository();
    const service = new RoomService(repository, hudsonHustleReleasedConfigs);
    const created = await service.createRoom({
      hostName: "Ava",
      playerCount: 2,
      configId: "v0.5-river-crossings",
      turnTimeLimitSeconds: 30
    });
    const joined = await service.joinRoom(created.roomCode, {
      playerName: "Beau"
    });

    await service.setReady(created.roomCode, { seatId: created.seatId, playerSecret: created.playerSecret }, true);
    await service.setReady(created.roomCode, { seatId: joined.seatId, playerSecret: joined.playerSecret }, true);
    const started = await service.startRoom(created.roomCode, { playerSecret: created.playerSecret });
    await service.applyAction(
      created.roomCode,
      { seatId: created.seatId, playerSecret: created.playerSecret },
      {
        roomCode: created.roomCode,
        seatId: created.seatId,
        playerSecret: created.playerSecret,
        action: {
          type: "select_initial_tickets",
          keptTicketIds: started.snapshot.privateState?.pendingTickets.slice(0, 2).map((ticket) => ticket.id) ?? []
        }
      }
    );

    const joinedSnapshot = await service.getSnapshot(created.roomCode, {
      seatId: joined.seatId,
      playerSecret: joined.playerSecret
    });
    await service.applyAction(
      created.roomCode,
      { seatId: joined.seatId, playerSecret: joined.playerSecret },
      {
        roomCode: created.roomCode,
        seatId: joined.seatId,
        playerSecret: joined.playerSecret,
        action: {
          type: "select_initial_tickets",
          keptTicketIds: joinedSnapshot.privateState?.pendingTickets.slice(0, 2).map((ticket) => ticket.id) ?? []
        }
      }
    );

    let restoredDeadlineAt: number | null = null;
    const reloadedService = new RoomService(repository, hudsonHustleReleasedConfigs, undefined, (_roomCode, deadlineAt) => {
      restoredDeadlineAt = deadlineAt;
    });

    await reloadedService.rejoinRoom(created.roomCode, {
      seatId: created.seatId,
      playerSecret: created.playerSecret
    });

    expect(restoredDeadlineAt).not.toBeNull();
    expect(restoredDeadlineAt).toBeGreaterThan(Date.now());
  });

  it("allows any player with pending starting tickets to confirm before the active seat rotates naturally", async () => {
    const service = new RoomService(new MemoryRoomRepository(), hudsonHustleReleasedConfigs);
    const created = await service.createRoom({
      hostName: "Ava",
      playerCount: 2,
      configId: "v0.5-river-crossings",
      turnTimeLimitSeconds: 0
    });
    const joined = await service.joinRoom(created.roomCode, {
      playerName: "Beau"
    });

    await service.setReady(created.roomCode, { seatId: created.seatId, playerSecret: created.playerSecret }, true);
    await service.setReady(created.roomCode, { seatId: joined.seatId, playerSecret: joined.playerSecret }, true);
    const started = await service.startRoom(created.roomCode, { playerSecret: created.playerSecret });
    const guestSnapshot = await service.getSnapshot(created.roomCode, {
      seatId: joined.seatId,
      playerSecret: joined.playerSecret
    });

    const guestConfirmed = await service.applyAction(
      created.roomCode,
      { seatId: joined.seatId, playerSecret: joined.playerSecret },
      {
        roomCode: created.roomCode,
        seatId: joined.seatId,
        playerSecret: joined.playerSecret,
        action: {
          type: "select_initial_tickets",
          keptTicketIds: guestSnapshot.privateState?.pendingTickets.slice(0, 2).map((ticket) => ticket.id) ?? []
        }
      }
    );

    expect(guestConfirmed.room.status).toBe("active");
    expect(guestConfirmed.game?.phase).toBe("initialTickets");
    expect(guestConfirmed.privateState?.pendingTickets).toEqual([]);

    const hostConfirmed = await service.applyAction(
      created.roomCode,
      { seatId: created.seatId, playerSecret: created.playerSecret },
      {
        roomCode: created.roomCode,
        seatId: created.seatId,
        playerSecret: created.playerSecret,
        action: {
          type: "select_initial_tickets",
          keptTicketIds: started.snapshot.privateState?.pendingTickets.slice(0, 2).map((ticket) => ticket.id) ?? []
        }
      }
    );

    expect(hostConfirmed.game?.phase).toBe("main");
    expect(hostConfirmed.room.activeSeatId).toBe(created.seatId);
  });

  it("immediately resolves an expired timer after reloading a persisted room", async () => {
    vi.useFakeTimers();
    try {
      const repository = new MemoryRoomRepository();
      const service = new RoomService(repository, hudsonHustleReleasedConfigs);
      const created = await service.createRoom({
        hostName: "Ava",
        playerCount: 2,
        configId: "v0.5-river-crossings",
        turnTimeLimitSeconds: 30
      });
      const joined = await service.joinRoom(created.roomCode, {
        playerName: "Beau"
      });

      await service.setReady(created.roomCode, { seatId: created.seatId, playerSecret: created.playerSecret }, true);
      await service.setReady(created.roomCode, { seatId: joined.seatId, playerSecret: joined.playerSecret }, true);
      const started = await service.startRoom(created.roomCode, { playerSecret: created.playerSecret });
      await service.applyAction(
        created.roomCode,
        { seatId: created.seatId, playerSecret: created.playerSecret },
        {
          roomCode: created.roomCode,
          seatId: created.seatId,
          playerSecret: created.playerSecret,
          action: {
            type: "select_initial_tickets",
            keptTicketIds: started.snapshot.privateState?.pendingTickets.slice(0, 2).map((ticket) => ticket.id) ?? []
          }
        }
      );

      const joinedSnapshot = await service.getSnapshot(created.roomCode, {
        seatId: joined.seatId,
        playerSecret: joined.playerSecret
      });
      await service.applyAction(
        created.roomCode,
        { seatId: joined.seatId, playerSecret: joined.playerSecret },
        {
          roomCode: created.roomCode,
          seatId: joined.seatId,
          playerSecret: joined.playerSecret,
          action: {
            type: "select_initial_tickets",
            keptTicketIds: joinedSnapshot.privateState?.pendingTickets.slice(0, 2).map((ticket) => ticket.id) ?? []
          }
        }
      );

      const storedRoom = (repository as any).rooms.get(created.roomCode);
      storedRoom.deadlineAt = new Date(Date.now() - 1000).toISOString();

      const deadlineChanges: Array<number | null> = [];
      const observedService = new RoomService(repository, hudsonHustleReleasedConfigs, undefined, (_roomCode, deadlineAt) => {
        deadlineChanges.push(deadlineAt);
      });
      const snapshotBefore = await observedService.getSnapshot(created.roomCode, {
        seatId: created.seatId,
        playerSecret: created.playerSecret
      });

      await vi.advanceTimersByTimeAsync(0);
      await vi.runAllTicks();

      const snapshotAfter = await observedService.getSnapshot(created.roomCode, {
        seatId: created.seatId,
        playerSecret: created.playerSecret
      });

      expect(snapshotBefore.room.activeSeatId).toBe(created.seatId);
      expect(deadlineChanges.length).toBeGreaterThan(1);
      expect(deadlineChanges[0]).not.toBeNull();
      expect(deadlineChanges.at(-1)).not.toBeNull();
      expect((deadlineChanges.at(-1) ?? 0)).toBeGreaterThan(deadlineChanges[0] ?? 0);
      expect(snapshotAfter.room.activeSeatId).toBe(joined.seatId);
    } finally {
      vi.useRealTimers();
    }
  });

  it("keeps the same deadline after the first draw and auto-completes the turn on timeout", async () => {
    vi.useFakeTimers();
    try {
      let latestDeadlineAt: number | null = null;
      const service = new RoomService(new MemoryRoomRepository(), hudsonHustleReleasedConfigs, undefined, (_roomCode, deadlineAt) => {
        latestDeadlineAt = deadlineAt;
      });

      const created = await service.createRoom({
        hostName: "Ava",
        playerCount: 2,
        configId: "v0.5-river-crossings",
        turnTimeLimitSeconds: 15
      });
      const joined = await service.joinRoom(created.roomCode, {
        playerName: "Beau"
      });

      await service.setReady(created.roomCode, { seatId: created.seatId, playerSecret: created.playerSecret }, true);
      await service.setReady(created.roomCode, { seatId: joined.seatId, playerSecret: joined.playerSecret }, true);
      const started = await service.startRoom(created.roomCode, { playerSecret: created.playerSecret });

      await service.applyAction(
        created.roomCode,
        { seatId: created.seatId, playerSecret: created.playerSecret },
        {
          roomCode: created.roomCode,
          seatId: created.seatId,
          playerSecret: created.playerSecret,
          action: {
            type: "select_initial_tickets",
            keptTicketIds: started.snapshot.privateState?.pendingTickets.slice(0, 2).map((ticket) => ticket.id) ?? []
          }
        }
      );

      const guestSnapshot = await service.getSnapshot(created.roomCode, {
        seatId: joined.seatId,
        playerSecret: joined.playerSecret
      });
      await service.applyAction(
        created.roomCode,
        { seatId: joined.seatId, playerSecret: joined.playerSecret },
        {
          roomCode: created.roomCode,
          seatId: joined.seatId,
          playerSecret: joined.playerSecret,
          action: {
            type: "select_initial_tickets",
            keptTicketIds: guestSnapshot.privateState?.pendingTickets.slice(0, 2).map((ticket) => ticket.id) ?? []
          }
        }
      );

      const roomBeforeDraw = (service as any).rooms.get(created.roomCode);
      const initialDeadlineAt = roomBeforeDraw.deadlineAt;
      expect(initialDeadlineAt).not.toBeNull();

      const hostBeforeDraw = await service.getSnapshot(created.roomCode, {
        seatId: created.seatId,
        playerSecret: created.playerSecret
      });
      expect(hostBeforeDraw.privateState?.hand).toHaveLength(4);

      await service.applyAction(
        created.roomCode,
        { seatId: created.seatId, playerSecret: created.playerSecret },
        {
          roomCode: created.roomCode,
          seatId: created.seatId,
          playerSecret: created.playerSecret,
          action: {
            type: "draw_card",
            source: "deck"
          }
        }
      );

      const roomAfterFirstDraw = (service as any).rooms.get(created.roomCode);
      expect(roomAfterFirstDraw.game.turn.stage).toBe("drawing");
      expect(roomAfterFirstDraw.deadlineAt).toBe(initialDeadlineAt);
      expect(latestDeadlineAt).toBe(initialDeadlineAt);

      await vi.advanceTimersByTimeAsync(15_000);
      await vi.runAllTicks();

      const hostAfterTimeout = await service.getSnapshot(created.roomCode, {
        seatId: created.seatId,
        playerSecret: created.playerSecret
      });

      expect(hostAfterTimeout.room.activeSeatId).toBe(joined.seatId);
      expect(hostAfterTimeout.privateState?.hand).toHaveLength(6);
      expect((service as any).rooms.get(created.roomCode).deadlineAt).not.toBe(initialDeadlineAt);
    } finally {
      vi.useRealTimers();
    }
  });

  it("continues through a bot turn when a timed human timeout hands off to a server-owned seat", async () => {
    vi.useFakeTimers();
    try {
      let latestDeadlineAt: number | null = null;
      const service = new RoomService(new MemoryRoomRepository(), hudsonHustleReleasedConfigs, undefined, (_roomCode, deadlineAt) => {
        latestDeadlineAt = deadlineAt;
      });

      const created = await service.createRoom({
        hostName: "Ava",
        playerCount: 3,
        configId: "v0.5-river-crossings",
        turnTimeLimitSeconds: 15,
        botSeatIds: ["seat-2"]
      });
      const joined = await service.joinRoom(created.roomCode, {
        playerName: "Beau",
        preferredSeatId: "seat-3"
      });

      await service.setReady(created.roomCode, { seatId: created.seatId, playerSecret: created.playerSecret }, true);
      await service.setReady(created.roomCode, { seatId: joined.seatId, playerSecret: joined.playerSecret }, true);
      const started = await service.startRoom(created.roomCode, { playerSecret: created.playerSecret });

      await service.applyAction(
        created.roomCode,
        { seatId: created.seatId, playerSecret: created.playerSecret },
        {
          roomCode: created.roomCode,
          seatId: created.seatId,
          playerSecret: created.playerSecret,
          action: {
            type: "select_initial_tickets",
            keptTicketIds: started.snapshot.privateState?.pendingTickets.slice(0, 2).map((ticket) => ticket.id) ?? []
          }
        }
      );

      const guestSnapshot = await service.getSnapshot(created.roomCode, {
        seatId: joined.seatId,
        playerSecret: joined.playerSecret
      });
      await service.applyAction(
        created.roomCode,
        { seatId: joined.seatId, playerSecret: joined.playerSecret },
        {
          roomCode: created.roomCode,
          seatId: joined.seatId,
          playerSecret: joined.playerSecret,
          action: {
            type: "select_initial_tickets",
            keptTicketIds: guestSnapshot.privateState?.pendingTickets.slice(0, 2).map((ticket) => ticket.id) ?? []
          }
        }
      );

      const beforeTimeout = await service.getSnapshot(created.roomCode, {
        seatId: created.seatId,
        playerSecret: created.playerSecret
      });
      expect(beforeTimeout.room.activeSeatId).toBe(created.seatId);

      await vi.advanceTimersByTimeAsync(15_000);
      await vi.runAllTicks();

      const afterTimeout = await service.getSnapshot(created.roomCode, {
        seatId: joined.seatId,
        playerSecret: joined.playerSecret
      });

      expect(afterTimeout.room.activeSeatId).toBe(joined.seatId);
      expect(afterTimeout.game?.players.find((player) => player.name === "Henry Hudson")).toBeTruthy();
      expect(latestDeadlineAt).not.toBeNull();
      expect((latestDeadlineAt ?? 0)).toBeGreaterThan(Date.now());
    } finally {
      vi.useRealTimers();
    }
  });

  it("resumes a persisted mixed room immediately when the restored active seat is server-owned", async () => {
    const repository = new MemoryRoomRepository();
    const service = new RoomService(repository, hudsonHustleReleasedConfigs);
    const created = await service.createRoom({
      hostName: "Ava",
      playerCount: 3,
      configId: "v0.5-river-crossings",
      turnTimeLimitSeconds: 30,
      botSeatIds: ["seat-2"]
    });
    const joined = await service.joinRoom(created.roomCode, {
      playerName: "Beau",
      preferredSeatId: "seat-3"
    });

    await service.setReady(created.roomCode, { seatId: created.seatId, playerSecret: created.playerSecret }, true);
    await service.setReady(created.roomCode, { seatId: joined.seatId, playerSecret: joined.playerSecret }, true);
    const started = await service.startRoom(created.roomCode, { playerSecret: created.playerSecret });

    await service.applyAction(
      created.roomCode,
      { seatId: created.seatId, playerSecret: created.playerSecret },
      {
        roomCode: created.roomCode,
        seatId: created.seatId,
        playerSecret: created.playerSecret,
        action: {
          type: "select_initial_tickets",
          keptTicketIds: started.snapshot.privateState?.pendingTickets.slice(0, 2).map((ticket) => ticket.id) ?? []
        }
      }
    );

    const guestSnapshot = await service.getSnapshot(created.roomCode, {
      seatId: joined.seatId,
      playerSecret: joined.playerSecret
    });
    await service.applyAction(
      created.roomCode,
      { seatId: joined.seatId, playerSecret: joined.playerSecret },
      {
        roomCode: created.roomCode,
        seatId: joined.seatId,
        playerSecret: joined.playerSecret,
        action: {
          type: "select_initial_tickets",
          keptTicketIds: guestSnapshot.privateState?.pendingTickets.slice(0, 2).map((ticket) => ticket.id) ?? []
        }
      }
    );

    await service.applyAction(
      created.roomCode,
      { seatId: created.seatId, playerSecret: created.playerSecret },
      {
        roomCode: created.roomCode,
        seatId: created.seatId,
        playerSecret: created.playerSecret,
        action: {
          type: "draw_card",
          source: "deck"
        }
      }
    );

    await service.applyAction(
      created.roomCode,
      { seatId: created.seatId, playerSecret: created.playerSecret },
      {
        roomCode: created.roomCode,
        seatId: created.seatId,
        playerSecret: created.playerSecret,
        action: {
          type: "draw_card",
          source: "deck"
        }
      }
    );

    const storedRoom = (repository as any).rooms.get(created.roomCode);
    storedRoom.deadlineAt = new Date(Date.now() + 15_000).toISOString();

    const reloadedService = new RoomService(repository, hudsonHustleReleasedConfigs);
    const resumed = await reloadedService.getSnapshot(created.roomCode, {
      seatId: joined.seatId,
      playerSecret: joined.playerSecret
    });

    expect(resumed.room.activeSeatId).toBe(joined.seatId);
  });

  it("keeps reconnect and disconnect semantics stable for human seats in a mixed active room", async () => {
    const service = new RoomService(new MemoryRoomRepository(), hudsonHustleReleasedConfigs);
    const created = await service.createRoom({
      hostName: "Ava",
      playerCount: 3,
      configId: "v0.5-river-crossings",
      turnTimeLimitSeconds: 30,
      botSeatIds: ["seat-2"]
    });
    const joined = await service.joinRoom(created.roomCode, {
      playerName: "Beau",
      preferredSeatId: "seat-3"
    });

    await service.setReady(created.roomCode, { seatId: created.seatId, playerSecret: created.playerSecret }, true);
    await service.setReady(created.roomCode, { seatId: joined.seatId, playerSecret: joined.playerSecret }, true);
    const started = await service.startRoom(created.roomCode, { playerSecret: created.playerSecret });

    await service.applyAction(
      created.roomCode,
      { seatId: created.seatId, playerSecret: created.playerSecret },
      {
        roomCode: created.roomCode,
        seatId: created.seatId,
        playerSecret: created.playerSecret,
        action: {
          type: "select_initial_tickets",
          keptTicketIds: started.snapshot.privateState?.pendingTickets.slice(0, 2).map((ticket) => ticket.id) ?? []
        }
      }
    );

    const guestSnapshot = await service.getSnapshot(created.roomCode, {
      seatId: joined.seatId,
      playerSecret: joined.playerSecret
    });
    await service.applyAction(
      created.roomCode,
      { seatId: joined.seatId, playerSecret: joined.playerSecret },
      {
        roomCode: created.roomCode,
        seatId: joined.seatId,
        playerSecret: joined.playerSecret,
        action: {
          type: "select_initial_tickets",
          keptTicketIds: guestSnapshot.privateState?.pendingTickets.slice(0, 2).map((ticket) => ticket.id) ?? []
        }
      }
    );

    await service.disconnectSeat(created.roomCode, joined.seatId);
    const afterDisconnect = await service.getSnapshot(created.roomCode, {
      seatId: created.seatId,
      playerSecret: created.playerSecret
    });

    expect(afterDisconnect.room.seats.find((seat) => seat.seatId === joined.seatId)?.connected).toBe(false);
    expect(afterDisconnect.room.seats.find((seat) => seat.seatId === "seat-2")?.connected).toBe(true);

    const afterReconnect = await service.connectSeat(created.roomCode, {
      seatId: joined.seatId,
      playerSecret: joined.playerSecret
    });

    expect(afterReconnect.room.seats.find((seat) => seat.seatId === joined.seatId)?.connected).toBe(true);
    expect(afterReconnect.room.seats.find((seat) => seat.seatId === "seat-2")?.controllerType).toBe("bot");
  });
});

describe("bot seat names", () => {
  it("names bots for the map and the difficulty", async () => {
    const service = new RoomService(new MemoryRoomRepository(), hudsonHustleReleasedConfigs);
    const created = await service.createRoom({
      hostName: "Ava",
      playerCount: 3,
      configId: "henan",
      turnTimeLimitSeconds: 0,
      botSeatIds: ["seat-2", "seat-3"],
      botDifficulty: "hard"
    });
    expect(created.snapshot.room.seats.map((seat) => seat.playerName)).toEqual(["Ava", "岳飞", "包青天"]);
  });

  it("gives expert bots the top rung of the map's names", async () => {
    const service = new RoomService(new MemoryRoomRepository(), hudsonHustleReleasedConfigs);
    const created = await service.createRoom({
      hostName: "Ava",
      playerCount: 3,
      configId: "henan",
      turnTimeLimitSeconds: 0,
      botSeatIds: ["seat-2", "seat-3"],
      botDifficulty: "expert"
    });
    expect(created.snapshot.room.seats.map((seat) => seat.playerName)).toEqual(["Ava", "老子", "庄子"]);
  });

  describe("changing the map between games", () => {
    /** A room on New York whose first game has just finished. `bots` fills the seats after the guest's. */
    async function finishedRoom(options: { playerCount?: 2 | 3 | 4; botSeatIds?: string[]; onGameStarted?: (roomCode: string, seats: { seatId: string }[]) => void } = {}) {
      const repository = new MemoryRoomRepository();
      const service = new RoomService(repository, hudsonHustleReleasedConfigs, undefined, undefined, undefined, undefined, options.onGameStarted);
      const created = await service.createRoom({
        hostName: "Ava",
        playerCount: options.playerCount ?? 2,
        configId: "v0.5-river-crossings",
        turnTimeLimitSeconds: 0,
        botSeatIds: options.botSeatIds,
        botDifficulty: "hard"
      });
      const joined = await service.joinRoom(created.roomCode, { playerName: "Beau" });
      const host = { seatId: created.seatId, playerSecret: created.playerSecret };
      const guest = { seatId: joined.seatId, playerSecret: joined.playerSecret };
      await service.setReady(created.roomCode, host, true);
      await service.setReady(created.roomCode, guest, true);
      await service.startRoom(created.roomCode, { playerSecret: created.playerSecret });
      const finish = () => {
        const room = (service as any).rooms.get(created.roomCode);
        room.game.phase = "gameOver";
        room.status = "finished";
      };
      return { repository, service, roomCode: created.roomCode, host, guest, finish };
    }

    it("deals the next game on the new map and keeps every seat where it was", async () => {
      const { service, roomCode, host, guest, finish } = await finishedRoom();
      const before = await service.getSnapshot(roomCode, host);
      finish();

      const { snapshot } = await service.restartRoom(roomCode, { playerSecret: host.playerSecret, configId: "berlin" });

      expect(snapshot.room.configId).toBe("berlin");
      expect(snapshot.room.mapName).toBe(hudsonHustleReleasedConfigs.find((config) => config.configId === "berlin")?.mapName);
      expect(snapshot.room.status).toBe("active");
      expect(snapshot.game?.phase).toBe("initialTickets");
      expect(snapshot.game?.mapId).not.toBe(before.game?.mapId);
      expect(snapshot.room.hostSeatId).toBe(before.room.hostSeatId);
      expect(snapshot.room.seats.map((seat) => [seat.seatId, seat.playerName, seat.playerId, seat.isHost])).toEqual(
        before.room.seats.map((seat) => [seat.seatId, seat.playerName, seat.playerId, seat.isHost])
      );

      // The secret a guest was given for the first game still opens the same seat, and its tickets are the new map's.
      const berlin = getHudsonHustleMapByConfigId("berlin");
      const guestView = await service.getSnapshot(roomCode, guest);
      expect(guestView.privateState?.seatId).toBe(guest.seatId);
      expect(guestView.privateState?.pendingTickets.length).toBeGreaterThan(0);
      for (const ticket of guestView.privateState?.pendingTickets ?? []) {
        expect(berlin.tickets.map((entry) => entry.id)).toContain(ticket.id);
      }
    });

    it("renames the bots for the new map at the strength they had", async () => {
      const { service, roomCode, host, finish } = await finishedRoom({ playerCount: 4, botSeatIds: ["seat-3", "seat-4"] });
      const names = async () => (await service.getSnapshot(roomCode, host)).room.seats.map((seat) => seat.playerName);
      expect(await names()).toEqual(["Ava", "Beau", botName("v0.5-river-crossings", "hard", 0), botName("v0.5-river-crossings", "hard", 1)]);
      finish();

      const { snapshot } = await service.restartRoom(roomCode, { playerSecret: host.playerSecret, configId: "henan" });

      expect(await names()).toEqual(["Ava", "Beau", botName("henan", "hard", 0), botName("henan", "hard", 1)]);
      expect(snapshot.game?.players.map((player) => player.name)).toEqual(await names());
      expect(snapshot.room.seats.filter((seat) => seat.controllerType === "bot").map((seat) => seat.seatId)).toEqual(["seat-3", "seat-4"]);
    });

    it("keeps the map and the bots' names when no map is given", async () => {
      const { service, roomCode, host, finish } = await finishedRoom({ playerCount: 3, botSeatIds: ["seat-3"] });
      finish();
      const { snapshot } = await service.restartRoom(roomCode, { playerSecret: host.playerSecret });
      expect(snapshot.room.configId).toBe("v0.5-river-crossings");
      expect(snapshot.room.seats[2].playerName).toBe(botName("v0.5-river-crossings", "hard", 0));
    });

    it("refuses anyone but the host", async () => {
      const { service, roomCode, host, guest, finish } = await finishedRoom();
      finish();
      await expect(service.restartRoom(roomCode, { playerSecret: guest.playerSecret, configId: "berlin" })).rejects.toMatchObject({ statusCode: 403 });
      expect((await service.getSnapshot(roomCode, host)).room.configId).toBe("v0.5-river-crossings");
    });

    it("refuses while a game is being played", async () => {
      const { service, roomCode, host } = await finishedRoom();
      await expect(service.restartRoom(roomCode, { playerSecret: host.playerSecret, configId: "berlin" })).rejects.toThrow(/not finished/);
      const snapshot = await service.getSnapshot(roomCode, host);
      expect(snapshot.room.configId).toBe("v0.5-river-crossings");
      expect(snapshot.room.status).toBe("active");
    });

    it("refuses a map that is unknown or not released, and leaves the finished game alone", async () => {
      const { service, roomCode, host, finish } = await finishedRoom();
      finish();
      for (const configId of ["atlantis", "", 7, null, "__proto__"]) {
        await expect(service.restartRoom(roomCode, { playerSecret: host.playerSecret, configId } as never)).rejects.toMatchObject({ statusCode: 400 });
      }
      const snapshot = await service.getSnapshot(roomCode, host);
      expect(snapshot.room.configId).toBe("v0.5-river-crossings");
      expect(snapshot.room.status).toBe("finished");
    });

    it("refuses a map this server does not offer", async () => {
      const repository = new MemoryRoomRepository();
      const offered = hudsonHustleReleasedConfigs.filter((config) => config.configId !== "berlin");
      const service = new RoomService(repository, offered);
      const created = await service.createRoom({ hostName: "Ava", playerCount: 2, configId: "v0.5-river-crossings", turnTimeLimitSeconds: 0, botSeatIds: ["seat-2"] });
      await service.setReady(created.roomCode, { seatId: created.seatId, playerSecret: created.playerSecret }, true);
      await service.startRoom(created.roomCode, { playerSecret: created.playerSecret });
      const room = (service as any).rooms.get(created.roomCode);
      room.game.phase = "gameOver";
      room.status = "finished";
      await expect(service.restartRoom(created.roomCode, { playerSecret: created.playerSecret, configId: "berlin" })).rejects.toMatchObject({ statusCode: 400 });
    });

    it("gives a guest who reconnects the new game, also after the server has restarted", async () => {
      const { repository, service, roomCode, host, guest, finish } = await finishedRoom();
      finish();
      await service.disconnectSeat(roomCode, guest.seatId);
      await service.restartRoom(roomCode, { playerSecret: host.playerSecret, configId: "japan" });

      const rejoined = await service.rejoinRoom(roomCode, guest);
      expect(rejoined.seatId).toBe(guest.seatId);
      expect(rejoined.snapshot.room.configId).toBe("japan");
      expect(rejoined.snapshot.game?.mapId).toBe(getHudsonHustleMapByConfigId("japan").id);
      expect(rejoined.snapshot.privateState?.pendingTickets.length).toBeGreaterThan(0);

      const afterReboot = new RoomService(repository, hudsonHustleReleasedConfigs);
      const reloaded = await afterReboot.rejoinRoom(roomCode, guest);
      expect(reloaded.snapshot.room.configId).toBe("japan");
      expect(reloaded.snapshot.room.mapName).toBe(rejoined.snapshot.room.mapName);
      expect(reloaded.snapshot.game?.mapId).toBe(rejoined.snapshot.game?.mapId);
    });

    it("hands every seated player the whole new game at once, and no bot", async () => {
      const onGameStarted = vi.fn();
      const { service, roomCode, host, finish } = await finishedRoom({ playerCount: 3, botSeatIds: ["seat-3"], onGameStarted });
      finish();
      await service.restartRoom(roomCode, { playerSecret: host.playerSecret, configId: "berlin" });

      expect(onGameStarted).toHaveBeenCalledTimes(1);
      const [code, seats] = onGameStarted.mock.calls[0];
      expect(code).toBe(roomCode);
      expect(seats.map((entry: { seatId: string }) => entry.seatId)).toEqual(["seat-1", "seat-2"]);
      for (const { seatId, snapshot } of seats) {
        expect(snapshot.room.configId).toBe("berlin");
        expect(snapshot.game.mapId).toBe(getHudsonHustleMapByConfigId("berlin").id);
        expect(snapshot.privateState.seatId).toBe(seatId);
      }
    });
  });
});

describe("what the table sees while a bot thinks", () => {
  it("sends a player's move to the table before an expert bot has finished thinking", async () => {
    // A thinker that answers at once, until `hold` is set; then each question waits to be let go.
    const held: Array<() => void> = [];
    let hold = false;
    const thinker = {
      choose: (context: BotDecisionContext) =>
        new Promise<GameAction>((resolve) => {
          const answer = () => resolve(chooseBotAction(context));
          if (hold) {
            held.push(answer);
          } else {
            answer();
          }
        })
    };
    const updates: RoomUpdate[] = [];
    const service = new RoomService(
      new MemoryRoomRepository(),
      hudsonHustleReleasedConfigs,
      (_roomCode, update) => updates.push(update),
      undefined,
      undefined,
      undefined,
      undefined,
      undefined,
      thinker
    );
    const created = await service.createRoom({
      hostName: "Ava",
      playerCount: 2,
      configId: "v0.5-river-crossings",
      turnTimeLimitSeconds: 0,
      botSeatIds: ["seat-2"],
      botDifficulty: "expert"
    });
    const host = { seatId: created.seatId, playerSecret: created.playerSecret };
    const send = (action: GameAction) => service.applyAction(created.roomCode, host, { roomCode: created.roomCode, ...host, action });
    await service.setReady(created.roomCode, host, true);
    const started = await service.startRoom(created.roomCode, { playerSecret: created.playerSecret });
    await send({ type: "select_initial_tickets", keptTicketIds: started.snapshot.privateState?.pendingTickets.slice(0, 2).map((ticket) => ticket.id) ?? [] });
    const handBefore = (await service.getSnapshot(created.roomCode, host)).game?.players[0]?.handCount ?? 0;

    await send({ type: "draw_card", source: "deck" });
    hold = true;
    const secondDraw = send({ type: "draw_card", source: "deck" });
    await vi.waitFor(() => expect(held.length).toBe(1));

    // The bot is still thinking, and the table already shows the second card in Ava's hand and the bot to move.
    const latest = updates.at(-1);
    expect(latest?.room.activeSeatId).toBe("seat-2");
    expect(latest?.game?.players[0]?.handCount).toBe(handBefore + 2);
    expect(latest?.privateStates.find((state) => state.seatId === host.seatId)?.hand).toBeDefined();

    hold = false;
    held.forEach((answer) => answer());
    await secondDraw;
    expect(updates.at(-1)?.room.activeSeatId).toBe(host.seatId);
  });
});
