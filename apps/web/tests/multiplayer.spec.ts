import { expect, test, type Page } from "@playwright/test";
import { io } from "socket.io-client";
import { chooseBotAction, type RoomSnapshot } from "@hudson-hustle/game-core";
import { getHudsonHustleMapByConfigId } from "@hudson-hustle/game-data";
import { decodeReconnectToken } from "../src/reconnect-token";

const SESSION_KEY = "hudson-hustle-multiplayer-session-v2";
const API_BASE_URL = `http://127.0.0.1:${process.env.HH_E2E_API_PORT ?? 8791}`;

/**
 * The first-run tour covers the ticket chooser until it is dismissed. These tests are about the
 * game flow, so every page starts as a returning player who has already seen it.
 */
async function skipFirstRunTour(page: Page): Promise<void> {
  await page.addInitScript(() => window.localStorage.setItem("hh-tour-seen-v2", "1"));
}

async function waitForApi(page: Page): Promise<void> {
  await expect
    .poll(async () => {
      const response = await page.request.get(`${API_BASE_URL}/health`).catch(() => null);
      return response?.ok() ?? false;
    })
    .toBe(true);
}

async function clearInitialTicketChoice(page: Page): Promise<void> {
  const keepTicketsButton = page.getByRole("button", { name: /Keep 2 tickets/ });
  const ticketPickerVisible = await keepTicketsButton
    .waitFor({ state: "visible", timeout: 2500 })
    .then(() => true)
    .catch(() => false);

  if (!ticketPickerVisible) {
    return;
  }

  await keepTicketsButton.click().catch(async () => {
    const stillVisible = await keepTicketsButton.isVisible().catch(() => false);
    if (stillVisible) {
      throw new Error("Initial ticket confirm button stayed visible after click.");
    }
  });
}

async function openMultiplayerSetup(page: Page): Promise<void> {
  await skipFirstRunTour(page);
  await page.goto("/");
  await waitForApi(page);
  await expect(page.getByRole("heading", { name: "Hudson Hustle" })).toBeVisible();
  await page.getByTestId("gateway-online").click();
  await expect(page.getByRole("heading", { name: "Online" })).toBeVisible();
  await expect(page.getByTestId("online-mode-gateway")).toBeVisible();
  await expect(page.getByTestId("online-start-game")).toBeVisible();
  await expect(page.getByTestId("online-join-room")).toBeVisible();
}

async function openLocalSetup(page: Page): Promise<void> {
  await skipFirstRunTour(page);
  await page.goto("/");
  await waitForApi(page);
  await page.getByTestId("gateway-local").click();
  await expect(page.getByRole("heading", { name: "Pass-and-play" })).toBeVisible();
}

async function openJoinRoomPanel(page: Page) {
  await page.getByTestId("online-join-room").click();
  const joinPanel = page.getByTestId("join-room-panel");
  await expect(joinPanel).toBeVisible();
  return joinPanel;
}

async function createRoom(
  page: Page,
  options?: { timerAdjustments?: number; expectedTimerText?: string; botSeats?: string[]; playerCount?: 2 | 3 | 4 }
): Promise<{ roomCode: string; seatId: string; playerSecret: string }> {
  await page.getByTestId("online-start-game").click();
  const createPanel = page.getByTestId("create-room-panel");
  const timerAdjustments = options?.timerAdjustments ?? 2;
  const expectedTimerText = options?.expectedTimerText ?? "30s";
  const botSeats = new Set(options?.botSeats ?? []);
  const playerCount = options?.playerCount ?? 2;
  await createPanel.getByLabel("Your name").fill("Host");
  await createPanel.getByLabel("Players").selectOption(String(playerCount));
  for (const seatId of botSeats) {
    await createPanel.getByTestId(`seat-plan-toggle-${seatId}`).click();
  }
  for (let index = 0; index < timerAdjustments; index += 1) {
    await createPanel.getByRole("button", { name: "15 seconds more" }).click();
  }
  await expect(createPanel.locator(".timer-picker__value")).toHaveText(expectedTimerText);
  await createPanel.getByRole("button", { name: "Create room" }).click();
  await expect(page.getByTestId("lobby-status-banner")).toBeVisible({ timeout: 10000 });
  await expect(page.getByTestId("seat-row-seat-1")).toHaveAttribute("data-connection", "connected");

  const session = await page.evaluate((key) => window.localStorage.getItem(key), SESSION_KEY);
  expect(session).not.toBeNull();
  return decodeReconnectToken(session ?? "");
}

async function joinRoom(
  page: Page,
  roomCode: string,
  options?: { seatId?: string; playerName?: string }
): Promise<{ roomCode: string; seatId: string; playerSecret: string }> {
  const joinPanel = await openJoinRoomPanel(page);
  const seatId = options?.seatId ?? "seat-2";
  const playerName = options?.playerName ?? "Guest";
  await joinPanel.getByLabel("Room code").fill(roomCode);
  await joinPanel.getByRole("button", { name: "Preview" }).click();
  await expect(page.getByRole("button", { name: `Seat ${seatId.replace("seat-", "")}` })).toBeVisible();
  await page.getByRole("button", { name: `Seat ${seatId.replace("seat-", "")}` }).click();
  await joinPanel.getByRole("button", { name: "Take a seat" }).click();
  await joinPanel.getByLabel("Your name").fill(playerName);
  await joinPanel.getByRole("button", { name: "Join room" }).click();
  await expect(page.getByTestId("lobby-status-banner")).toBeVisible({ timeout: 10000 });
  await expect(page.getByTestId(`seat-row-${seatId}`)).toHaveAttribute("data-connection", "connected");

  const session = await page.evaluate((key) => window.localStorage.getItem(key), SESSION_KEY);
  expect(session).not.toBeNull();
  return decodeReconnectToken(session ?? "");
}

test("multiplayer room lifecycle covers connected badges, private state, reconnect, and timer display", async ({ browser }) => {
  const hostContext = await browser.newContext();
  const guestContext = await browser.newContext();
  const hostPage = await hostContext.newPage();
  const guestPage = await guestContext.newPage();

  await openMultiplayerSetup(hostPage);
  const hostSession = await createRoom(hostPage);
  await expect(hostPage.getByTestId("seat-row-seat-1")).toHaveAttribute("data-connection", "connected");

  await openMultiplayerSetup(guestPage);
  const guestSession = await joinRoom(guestPage, hostSession.roomCode);
  await expect(guestPage.getByTestId("seat-row-seat-2")).toHaveAttribute("data-connection", "connected");
  await expect(hostPage.getByTestId("seat-row-seat-2")).toHaveAttribute("data-connection", "connected");

  await hostPage.getByRole("button", { name: "Mark ready" }).click();
  await guestPage.getByRole("button", { name: "Mark ready" }).click();
  await expect(hostPage.getByRole("button", { name: "Start game" })).toBeEnabled();
  await hostPage.getByRole("button", { name: "Start game" }).click();
  await clearInitialTicketChoice(hostPage);
  await clearInitialTicketChoice(guestPage);

  await expect(hostPage.getByTestId("turn-status-banner")).toContainText("Your turn");
  await expect(hostPage.locator(".table-seats")).toBeVisible();
  await expect(hostPage.getByRole("button", { name: "Guide" })).toBeVisible();
  await expect(hostPage.getByRole("button", { name: "Score" })).toBeVisible();
  await expect(hostPage.getByRole("button", { name: "Leave room" })).toBeVisible();

  const hostTimerBadge = hostPage.getByTestId("turn-timer-badge");
  await expect(hostTimerBadge).toHaveText(/^(Timer 30s|\d+s left)$/);
  await hostPage.waitForTimeout(1500);
  await expect(hostTimerBadge).toHaveText(/^(Timer 30s|\d+s left)$/);

  const hostPrivate = await hostPage.request.post(`${API_BASE_URL}/rooms/${hostSession.roomCode}/snapshot`, {
    data: { seatId: hostSession.seatId, playerSecret: hostSession.playerSecret }
  });
  const guestPrivate = await guestPage.request.post(`${API_BASE_URL}/rooms/${hostSession.roomCode}/snapshot`, {
    data: { seatId: guestSession.seatId, playerSecret: guestSession.playerSecret }
  });
  const hostJson = (await hostPrivate.json()) as {
    privateState: { playerId: string | null; hand: unknown[]; tickets: unknown[] };
  };
  const guestJson = (await guestPrivate.json()) as {
    privateState: { playerId: string | null; hand: unknown[]; tickets: unknown[] };
  };
  expect(hostJson.privateState.playerId).not.toBeNull();
  expect(guestJson.privateState.playerId).not.toBeNull();
  expect(hostJson.privateState.playerId).not.toBe(guestJson.privateState.playerId);
  expect(hostJson.privateState.hand).toHaveLength(4);
  expect(guestJson.privateState.hand).toHaveLength(4);

  await guestPage.reload();
  await expect
    .poll(async () => {
      const pickerVisible = await guestPage.getByRole("button", { name: /Keep 2 tickets/ }).isVisible().catch(() => false);
      const bannerVisible = await guestPage.getByTestId("turn-status-banner").isVisible().catch(() => false);
      return pickerVisible || bannerVisible;
    })
    .toBe(true);

  await hostContext.close();
  await guestContext.close();
});

test("invalid saved reconnect tokens fall back to the gateway instead of crashing setup", async ({ browser }) => {
  const context = await browser.newContext();
  await context.addInitScript((sessionKey) => {
    window.localStorage.setItem(sessionKey, "hh1.not-valid-base64");
  }, SESSION_KEY);
  const page = await context.newPage();

  await skipFirstRunTour(page);
  await page.goto("/");
  await waitForApi(page);
  await expect(page.getByRole("heading", { name: "Hudson Hustle" })).toBeVisible();
  await expect(page.getByTestId("gateway-online")).toBeVisible();

  await context.close();
});

test("switching from a failed join preview to create clears stale setup errors", async ({ browser }) => {
  const context = await browser.newContext();
  const page = await context.newPage();

  await openMultiplayerSetup(page);
  const joinPanel = await openJoinRoomPanel(page);
  await joinPanel.getByLabel("Room code").fill("ABC123");
  await joinPanel.getByRole("button", { name: "Preview" }).click();
  await expect(page.getByText("No room has that code. Check it and try again.")).toBeVisible();

  await page.getByRole("button", { name: "Host a room" }).click();
  await expect(page.getByTestId("create-room-panel")).toBeVisible();
  await expect(page.getByText("No room has that code. Check it and try again.")).toHaveCount(0);

  await context.close();
});

test("join flow clears stale seat selections when previewing a different room", async ({ browser }) => {
  const hostOneContext = await browser.newContext();
  const hostTwoContext = await browser.newContext();
  const guestContext = await browser.newContext();
  const hostOnePage = await hostOneContext.newPage();
  const hostTwoPage = await hostTwoContext.newPage();
  const guestPage = await guestContext.newPage();

  await openMultiplayerSetup(hostOnePage);
  const firstRoom = await createRoom(hostOnePage, { playerCount: 3 });

  await openMultiplayerSetup(hostTwoPage);
  const secondRoom = await createRoom(hostTwoPage, { playerCount: 2 });

  await openMultiplayerSetup(guestPage);
  const joinPanel = await openJoinRoomPanel(guestPage);
  await joinPanel.getByLabel("Room code").fill(firstRoom.roomCode);
  await joinPanel.getByRole("button", { name: "Preview" }).click();
  const seatThreeButton = guestPage.getByRole("button", { name: "Seat 3" });
  await seatThreeButton.click();
  await expect(seatThreeButton).toHaveClass(/chip-button--selected/);

  await guestPage.locator(".setup-back-button").click();
  await expect(guestPage.getByTestId("online-mode-gateway")).toBeVisible();
  await guestPage.getByTestId("online-join-room").click();
  const roomCodeField = guestPage.getByTestId("join-room-panel").getByLabel("Room code");
  await expect(roomCodeField).toBeVisible();
  await roomCodeField.fill(secondRoom.roomCode);
  await guestPage.getByTestId("join-room-panel").getByRole("button", { name: "Preview" }).click();

  await expect(guestPage.getByText("1 open").first()).toBeVisible();
  await expect(guestPage.getByTestId("join-room-panel").getByRole("button", { name: "Take a seat" })).toBeDisabled();
  await expect(guestPage.getByRole("button", { name: "Seat 2" })).toBeVisible();

  await hostOneContext.close();
  await hostTwoContext.close();
  await guestContext.close();
});

test("initial multiplayer ticket choices can be confirmed independently without resetting another player's selection", async ({ browser }) => {
  const hostContext = await browser.newContext();
  const guestContext = await browser.newContext();
  const hostPage = await hostContext.newPage();
  const guestPage = await guestContext.newPage();

  await openMultiplayerSetup(hostPage);
  const hostSession = await createRoom(hostPage);
  await openMultiplayerSetup(guestPage);
  await joinRoom(guestPage, hostSession.roomCode);

  await hostPage.getByRole("button", { name: "Mark ready" }).click();
  await guestPage.getByRole("button", { name: "Mark ready" }).click();
  await hostPage.getByRole("button", { name: "Start game" }).click();

  const guestTickets = guestPage.locator(".ticket-stub--choice");
  await expect(guestTickets).toHaveCount(4);
  await guestTickets.nth(2).click();
  await guestTickets.nth(1).click();
  await expect(guestTickets.nth(0)).toHaveClass(/ticket-stub--kept/);
  await expect(guestTickets.nth(1)).not.toHaveClass(/ticket-stub--kept/);
  await expect(guestTickets.nth(2)).toHaveClass(/ticket-stub--kept/);

  await hostPage.getByRole("button", { name: /Keep 2 tickets/ }).click();
  await expect(hostPage.getByRole("button", { name: /Keep 2 tickets/ })).toHaveCount(0);
  await expect(guestTickets.nth(0)).toHaveClass(/ticket-stub--kept/);
  await expect(guestTickets.nth(1)).not.toHaveClass(/ticket-stub--kept/);
  await expect(guestTickets.nth(2)).toHaveClass(/ticket-stub--kept/);

  await guestPage.getByRole("button", { name: /Keep 2 tickets/ }).click();
  await expect(hostPage.getByTestId("turn-status-banner")).toContainText("Your turn");
  await expect(guestPage.getByTestId("turn-status-banner")).toContainText("Waiting");

  await hostContext.close();
  await guestContext.close();
});

test("timer display counts down from the lobby-selected timeout", async ({ browser }) => {
  const context = await browser.newContext();
  const page = await context.newPage();

  await openMultiplayerSetup(page);
  const { roomCode } = await createRoom(page, { timerAdjustments: 1, expectedTimerText: "15s" });

  const guestContext = await browser.newContext();
  const guestPage = await guestContext.newPage();
  await openMultiplayerSetup(guestPage);
  await joinRoom(guestPage, roomCode);

  await page.getByRole("button", { name: "Mark ready" }).click();
  await guestPage.getByRole("button", { name: "Mark ready" }).click();
  await page.getByRole("button", { name: "Start game" }).click();
  await clearInitialTicketChoice(page);
  await clearInitialTicketChoice(guestPage);

  const timerBadge = page.getByTestId("turn-timer-badge");
  await expect(timerBadge).toHaveText(/^(Timer 15s|\d+s left)$/);
  await page.getByRole("button", { name: "Draw from deck" }).click();
  await expect(timerBadge).toHaveText(/\d+s left/);
  await page.waitForTimeout(1500);
  await expect(timerBadge).toHaveText(/\d+s left/);

  await guestContext.close();
  await context.close();
});

test("drawing tickets in multiplayer offers no cancel path and still requires a keep decision", async ({ browser }) => {
  const hostContext = await browser.newContext();
  const guestContext = await browser.newContext();
  const hostPage = await hostContext.newPage();
  const guestPage = await guestContext.newPage();

  await openMultiplayerSetup(hostPage);
  const { roomCode } = await createRoom(hostPage);

  await openMultiplayerSetup(guestPage);
  await joinRoom(guestPage, roomCode);

  await hostPage.getByRole("button", { name: "Mark ready" }).click();
  await guestPage.getByRole("button", { name: "Mark ready" }).click();
  await hostPage.getByRole("button", { name: "Start game" }).click();
  await clearInitialTicketChoice(hostPage);
  await clearInitialTicketChoice(guestPage);

  await hostPage.getByRole("button", { name: "Draw tickets" }).click();
  await expect(hostPage.getByRole("button", { name: "Back" })).toHaveCount(0);
  await expect(hostPage.getByRole("button", { name: /Keep 1 ticket/ })).toBeVisible();

  const pickerCards = hostPage.locator(".ticket-stub--choice");
  await expect(pickerCards).toHaveCount(3);
  await pickerCards.nth(0).click();
  await expect(hostPage.getByRole("button", { name: /Keep 0 tickets/ })).toBeDisabled();
  await pickerCards.nth(1).click();
  await expect(hostPage.getByRole("button", { name: /Keep 1 ticket/ })).toBeEnabled();
  await hostPage.getByRole("button", { name: /Keep 1 ticket/ }).click();
  await expect(hostPage.getByRole("button", { name: /Keep 1 ticket/ })).toHaveCount(0);

  await guestContext.close();
  await hostContext.close();
});

test("host can leave the lobby without stranding the room", async ({ browser }) => {
  const hostContext = await browser.newContext();
  const guestContext = await browser.newContext();
  const replacementContext = await browser.newContext();
  const hostPage = await hostContext.newPage();
  const guestPage = await guestContext.newPage();
  const replacementPage = await replacementContext.newPage();

  await openMultiplayerSetup(hostPage);
  const { roomCode } = await createRoom(hostPage);
  await openMultiplayerSetup(guestPage);
  await joinRoom(guestPage, roomCode);

  await hostPage.getByRole("button", { name: "Leave room" }).click();
  // Leaving the lobby gives up the seat, so it is asked once more.
  await hostPage.getByRole("dialog").getByRole("button", { name: "Leave room" }).click();

  await expect(hostPage.getByRole("heading", { name: "Hudson Hustle" })).toBeVisible();
  await expect(hostPage.getByTestId("gateway-online")).toBeVisible();
  const session = await hostPage.evaluate((key) => window.localStorage.getItem(key), SESSION_KEY);
  expect(session).toBeNull();
  await expect(guestPage.getByTestId("seat-row-seat-1").getByText("Open seat")).toBeVisible();
  await expect(guestPage.getByTestId("seat-row-seat-2")).toHaveAttribute("data-host", "true");

  await openMultiplayerSetup(replacementPage);
  await joinRoom(replacementPage, roomCode, {
    seatId: "seat-1",
    playerName: "Returner"
  });
  await expect(guestPage.getByTestId("seat-row-seat-1")).toContainText("Returner");

  await replacementContext.close();
  await guestContext.close();
  await hostContext.close();
});

test("normal setup can create a room with one bot seat and start with the host alone", async ({ browser }) => {
  const context = await browser.newContext();
  const page = await context.newPage();

  await openMultiplayerSetup(page);
  await createRoom(page, { botSeats: ["seat-2"] });

  await expect(page.getByTestId("seat-row-seat-2")).toContainText("Henry Hudson");
  await expect(page.getByTestId("seat-row-seat-2")).toHaveAttribute("data-connection", "server");

  await page.getByRole("button", { name: "Mark ready" }).click();
  await expect(page.getByRole("button", { name: "Start game" })).toBeEnabled();
  await page.getByRole("button", { name: "Start game" }).click();
  await clearInitialTicketChoice(page);

  await expect(page.getByTestId("turn-status-banner")).toBeVisible();
  await page.getByRole("button", { name: "Guide" }).click();
  await expect(page.getByTestId("guidebook-screen")).toBeVisible();
  await page.getByRole("button", { name: "Back" }).click();
  await expect(page.getByTestId("turn-status-banner")).toBeVisible();
  await context.close();
});

test("normal setup can create a mixed room with multiple bot seats and only leave human seats joinable", async ({ browser }) => {
  const hostContext = await browser.newContext();
  const guestContext = await browser.newContext();
  const hostPage = await hostContext.newPage();
  const guestPage = await guestContext.newPage();

  await openMultiplayerSetup(hostPage);
  const { roomCode } = await createRoom(hostPage, {
    playerCount: 4,
    botSeats: ["seat-2", "seat-3"]
  });

  await expect(hostPage.getByTestId("seat-row-seat-2")).toContainText("Henry Hudson");
  await expect(hostPage.getByTestId("seat-row-seat-3")).toContainText("Nellie Bly");
  await expect(hostPage.getByTestId("seat-row-seat-4")).toContainText("Open seat");

  await openMultiplayerSetup(guestPage);
  const joinPanel = await openJoinRoomPanel(guestPage);
  await joinPanel.getByLabel("Room code").fill(roomCode);
  await joinPanel.getByRole("button", { name: "Preview" }).click();
  await expect(guestPage.getByRole("button", { name: "Seat 4" })).toBeVisible();
  await expect(guestPage.getByRole("button", { name: "Seat 2" })).toHaveCount(0);
  await expect(guestPage.getByRole("button", { name: "Seat 3" })).toHaveCount(0);
  await guestPage.getByRole("button", { name: "Seat 4" }).click();
  await joinPanel.getByRole("button", { name: "Take a seat" }).click();
  await joinPanel.getByLabel("Your name").fill("Guest");
  await joinPanel.getByRole("button", { name: "Join room" }).click();

  await expect(guestPage.getByTestId("seat-row-seat-2")).toContainText("Henry Hudson");
  await expect(guestPage.getByTestId("seat-row-seat-3")).toContainText("Nellie Bly");
  await expect(guestPage.getByTestId("seat-row-seat-4")).toContainText("Guest");

  await guestContext.close();
  await hostContext.close();
});

test("timed mixed rooms hand off through bot turns and still allow human reconnect", async ({ browser }) => {
  const hostContext = await browser.newContext();
  const guestContext = await browser.newContext();
  const hostPage = await hostContext.newPage();
  const guestPage = await guestContext.newPage();

  await openMultiplayerSetup(hostPage);
  const { roomCode } = await createRoom(hostPage, {
    playerCount: 3,
    botSeats: ["seat-2"],
    timerAdjustments: 1,
    expectedTimerText: "15s"
  });

  await openMultiplayerSetup(guestPage);
  await joinRoom(guestPage, roomCode, {
    seatId: "seat-3",
    playerName: "Guest"
  });

  await hostPage.getByRole("button", { name: "Mark ready" }).click();
  await guestPage.getByRole("button", { name: "Mark ready" }).click();
  await hostPage.getByRole("button", { name: "Start game" }).click();
  await clearInitialTicketChoice(hostPage);
  await clearInitialTicketChoice(guestPage);

  await expect(hostPage.getByTestId("turn-status-banner")).toContainText("Your turn");
  await expect(guestPage.getByTestId("turn-status-banner")).toContainText("Waiting");

  await expect
    .poll(async () => {
      return guestPage.getByTestId("turn-status-banner").textContent();
    }, { timeout: 25000 })
    .toContain("Your turn");

  await guestPage.reload();
  await expect
    .poll(async () => {
      const pickerVisible = await guestPage.getByRole("button", { name: /Keep 2 tickets/ }).isVisible().catch(() => false);
      const bannerText = await guestPage.getByTestId("turn-status-banner").textContent().catch(() => null);
      return pickerVisible || (typeof bannerText === "string" && bannerText.includes("Your turn"));
    }, { timeout: 10000 })
    .toBe(true);

  await guestContext.close();
  await hostContext.close();
});

test("guidebook opens from gateway and local setup without old tutorial chrome", async ({ browser }) => {
  const context = await browser.newContext();
  const page = await context.newPage();

  await skipFirstRunTour(page);
  await page.goto("/");
  await waitForApi(page);
  await page.getByTestId("gateway-onboarding").click();
  await expect(page.getByTestId("guidebook-screen")).toBeVisible();
  await expect(page.getByRole("heading", { name: "How to play" })).toBeVisible();
  await expect(page.locator(".tutorial-nav")).toHaveCount(0);
  // One page: every section is there, and its heading can be jumped to.
  await page.getByRole("link", { name: "Tickets" }).click();
  await expect(page.getByRole("heading", { name: "Tickets" })).toBeInViewport();

  const guideFontFamily = await page.locator(".guidebook-copy h1").evaluate((node) => {
    return window.getComputedStyle(node).fontFamily;
  });
  expect(guideFontFamily).toContain("Fraunces");

  await page.getByRole("button", { name: "Back" }).click();
  await expect(page.getByRole("heading", { name: "Hudson Hustle" })).toBeVisible();

  await openLocalSetup(page);
  await expect(page.getByRole("heading", { name: "Pass-and-play" })).toBeVisible();
  await page.getByRole("button", { name: "Guide" }).click();
  await expect(page.getByTestId("guidebook-screen")).toBeVisible();
  await page.getByRole("button", { name: "Back" }).click();
  await expect(page.getByRole("heading", { name: "Pass-and-play" })).toBeVisible();

  const setupHeadingFontFamily = await page.locator("main.setup-board-shell h1").evaluate((node) => {
    return window.getComputedStyle(node).fontFamily;
  });
  expect(setupHeadingFontFamily).toContain("IBM Plex Sans");

  const playersSectionFontFamily = await page.getByRole("heading", { name: "Seats" }).evaluate((node) => {
    return window.getComputedStyle(node).fontFamily;
  });
  expect(playersSectionFontFamily).not.toContain("Fraunces");

  // The table starts as one person against a bot, so the screen is never handed over.
  await page.getByRole("button", { name: "Start local game" }).click();
  await clearInitialTicketChoice(page);
  await expect(page.getByRole("button", { name: "I'm ready" })).toHaveCount(0);
  await page.getByRole("button", { name: "Guide" }).click();
  await expect(page.getByTestId("guidebook-screen")).toBeVisible();
  await page.getByRole("button", { name: "Back" }).click();
  await expect(page.locator(".table-seats")).toBeVisible();

  await context.close();
});

test("the lobby invite button copies a link that opens this room", async ({ browser }) => {
  const context = await browser.newContext({ permissions: ["clipboard-read", "clipboard-write"] });
  const page = await context.newPage();
  await openMultiplayerSetup(page);
  const { roomCode } = await createRoom(page);

  await page.getByRole("button", { name: "Copy invite link" }).click();
  await expect(page.getByRole("button", { name: "Link copied" })).toBeVisible();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toMatch(new RegExp(`/room/${roomCode}$`));
  await expect(page.getByRole("button", { name: "Copy invite link" })).toBeVisible({ timeout: 4000 });

  await context.close();
});

type SeatSession = { roomCode: string; seatId: string; playerSecret: string };

async function seatSnapshot(session: SeatSession): Promise<RoomSnapshot> {
  // The server allows one address 300 room requests a minute, and the whole suite is one address.
  // A refusal is waited out, not read as a snapshot: its body has no game in it.
  for (let attempt = 0; ; attempt += 1) {
    const response = await fetch(`${API_BASE_URL}/rooms/${session.roomCode}/snapshot`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ seatId: session.seatId, playerSecret: session.playerSecret })
    });
    if (response.status === 429 && attempt < 40) {
      await new Promise((resolve) => setTimeout(resolve, 2000));
      continue;
    }
    if (!response.ok) {
      throw new Error(`Snapshot of room ${session.roomCode} was refused: ${response.status}`);
    }
    return (await response.json()) as RoomSnapshot;
  }
}

/**
 * Plays the room's game to its end by moving for every seat the way a standard bot would, over the
 * same socket messages a browser sends. The browsers at the table only watch.
 */
async function playToTheEnd(sessions: SeatSession[]): Promise<void> {
  // The server allows a socket 40 messages in 10 seconds, so each seat's socket is replaced well before that.
  const MOVES_PER_SOCKET = 30;
  const open = async (session: SeatSession) => {
    const socket = io(API_BASE_URL, { forceNew: true });
    const refusals: string[] = [];
    socket.on("game:error", (payload: { message: string }) => refusals.push(payload.message));
    await new Promise<void>((resolve) => {
      socket.on("game:reconnected", () => resolve());
      socket.on("connect", () => socket.emit("room:subscribe", session));
    });
    return { socket, refusals, sent: 0 };
  };
  const links = new Map<string, Awaited<ReturnType<typeof open>>>();

  try {
    for (let move = 0; move < 3000; move += 1) {
      const views = await Promise.all(sessions.map(seatSnapshot));
      const game = views[0].game;
      if (!game || game.phase === "gameOver") {
        return;
      }
      const actorIndex = views.findIndex((view) => view.privateState?.playerId === game.players[game.activePlayerIndex].id);
      const session = sessions[actorIndex];
      const view = views[actorIndex];
      let link = links.get(session.seatId);
      if (!link || link.sent >= MOVES_PER_SOCKET) {
        link?.socket.disconnect();
        link = await open(session);
        links.set(session.seatId, link);
      }
      const action = chooseBotAction({
        config: getHudsonHustleMapByConfigId(view.room.configId),
        game,
        privateState: view.privateState!,
        difficulty: "standard"
      });
      const before = JSON.stringify(game);
      link.sent += 1;
      link.socket.emit("game:action", { action });
      const refusals = link.refusals;
      await expect
        .poll(
          async () => {
            expect(refusals).toEqual([]);
            return JSON.stringify((await seatSnapshot(session)).game) !== before;
          },
          { intervals: [5, 10, 25, 50] }
        )
        .toBe(true);
    }
    throw new Error("The game did not end.");
  } finally {
    for (const link of links.values()) {
      link.socket.disconnect();
    }
  }
}

test("after a game the host moves the room to another map and the guest is dealt in without reloading", async ({ browser }) => {
  test.setTimeout(180_000);
  const hostContext = await browser.newContext();
  const guestContext = await browser.newContext();
  const hostPage = await hostContext.newPage();
  const guestPage = await guestContext.newPage();

  await openMultiplayerSetup(hostPage);
  const hostSession = await createRoom(hostPage, { timerAdjustments: 0, expectedTimerText: "Untimed" });
  await openMultiplayerSetup(guestPage);
  const guestSession = await joinRoom(guestPage, hostSession.roomCode);
  await hostPage.getByRole("button", { name: "Mark ready" }).click();
  await guestPage.getByRole("button", { name: "Mark ready" }).click();
  await hostPage.getByRole("button", { name: "Start game" }).click();
  await expect(guestPage.locator(".table-seats")).toBeVisible();

  const first = await seatSnapshot(guestSession);
  const firstMap = getHudsonHustleMapByConfigId(first.room.configId);
  const berlin = getHudsonHustleMapByConfigId("berlin");
  const berlinOnly = berlin.routes.find((route) => !firstMap.routes.some((other) => other.id === route.id))!;
  const firstOnly = firstMap.routes.find((route) => !berlin.routes.some((other) => other.id === route.id))!;
  await expect(guestPage.locator(`[data-route-id="${firstOnly.id}"]`)).toHaveCount(1);

  // From here a reload of the guest's page would wipe this mark.
  await guestPage.evaluate(() => {
    (window as unknown as { stayedOpen: boolean }).stayedOpen = true;
  });

  await playToTheEnd([hostSession, guestSession]);

  await expect(hostPage.getByRole("button", { name: "Play again" })).toBeVisible({ timeout: 30_000 });
  await expect(guestPage.getByRole("button", { name: "Replay" })).toBeVisible({ timeout: 30_000 });
  // Only the host deals the next game, on this map or another.
  await expect(guestPage.getByRole("button", { name: "Play again" })).toHaveCount(0);
  await expect(guestPage.getByTestId("change-map-open")).toHaveCount(0);

  await hostPage.getByTestId("change-map-open").click();
  await hostPage.getByTestId("change-map-select").selectOption("berlin");
  await hostPage.getByTestId("change-map-start").click();

  // Both tables are on Berlin's board, choosing from Berlin's tickets.
  for (const page of [hostPage, guestPage]) {
    await expect(page.locator(`[data-route-id="${berlinOnly.id}"]`)).toHaveCount(1, { timeout: 15_000 });
    await expect(page.locator(`[data-route-id="${firstOnly.id}"]`)).toHaveCount(0);
    await expect(page.getByRole("button", { name: "Play again" })).toHaveCount(0);
    await expect(page.getByRole("button", { name: /Keep 2 tickets/ })).toBeVisible();
  }
  await expect(hostPage.getByTestId("change-map-start")).toHaveCount(0);
  expect(await guestPage.evaluate(() => (window as unknown as { stayedOpen?: boolean }).stayedOpen)).toBe(true);

  // Same seats, same people, same secrets; a new game on the new map.
  const second = await seatSnapshot(guestSession);
  expect(second.room.configId).toBe("berlin");
  expect(second.room.status).toBe("active");
  expect(second.game?.mapId).toBe(berlin.id);
  expect(second.room.seats.map((seat) => [seat.seatId, seat.playerName, seat.isHost])).toEqual(
    first.room.seats.map((seat) => [seat.seatId, seat.playerName, seat.isHost])
  );
  expect(second.privateState?.seatId).toBe(guestSession.seatId);
  for (const ticket of second.privateState?.pendingTickets ?? []) {
    expect(berlin.tickets.map((entry) => entry.id)).toContain(ticket.id);
  }
  const guestSaved = await guestPage.evaluate((key) => window.localStorage.getItem(key), SESSION_KEY);
  expect(decodeReconnectToken(guestSaved ?? "")).toEqual(guestSession);

  // The new game is played like any other: the guest keeps tickets and the room moves on.
  await clearInitialTicketChoice(hostPage);
  await clearInitialTicketChoice(guestPage);
  await expect(hostPage.getByTestId("turn-status-banner")).toContainText("Your turn");

  await hostContext.close();
  await guestContext.close();
});
