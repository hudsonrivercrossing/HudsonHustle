import { expect, test, type Locator, type Page } from "@playwright/test";
import { getHudsonHustleMapByConfigId, hudsonHustleCurrentConfigId } from "@hudson-hustle/game-data";

/**
 * The golden path of a local game, as a first-time player walks it: setup, tickets, cards, a route,
 * the end of a turn and a bot's reply. Nothing here talks to the server.
 *
 * A local game shuffles from a random seed, so no test depends on which cards are dealt.
 */

const map = getHudsonHustleMapByConfigId(hudsonHustleCurrentConfigId);

/** Setup's defaults: one person, one bot, the current map. */
async function startLocalGame(page: Page): Promise<void> {
  // First-run tips show up beside the table. A player reads one and taps "Got it"; so does the test,
  // whenever one is on screen before its next move.
  await page.addLocatorHandler(page.locator(".table-tip"), async (tip) => {
    await tip.getByRole("button", { name: "Got it" }).click();
  });
  await page.goto("/");
  await page.getByTestId("gateway-local").click();
  await expect(page.getByRole("heading", { name: "Pass-and-play" })).toBeVisible();
  await page.getByRole("button", { name: "Start local game" }).click();
}

async function keepStartingTickets(page: Page): Promise<void> {
  const chooser = page.getByRole("group", { name: /choose starting tickets/ });
  await expect(chooser).toBeVisible();
  await chooser.getByRole("button", { name: /^Keep \d tickets?$/ }).click();
  await expect(chooser).toHaveCount(0);
}

function deck(page: Page): Locator {
  return page.getByRole("button", { name: /^Draw from deck/ });
}

/** How many of each card the player holds, read from the hand as it is drawn on the table. */
async function readHand(page: Page): Promise<Record<string, number>> {
  const stacks = await page.locator(".table-hand__stack").evaluateAll((nodes) =>
    nodes.map((node) => [node.getAttribute("data-face") ?? "", Number.parseInt(node.getAttribute("aria-label") ?? "0", 10)] as const)
  );
  return Object.fromEntries(stacks);
}

function handSize(hand: Record<string, number>): number {
  return Object.values(hand).reduce((sum, count) => sum + count, 0);
}

async function drawTwoFromDeck(page: Page): Promise<void> {
  await deck(page).click();
  await expect(page.getByText("Draw one more card.")).toBeVisible();
  await deck(page).click();
}

async function endTurnAndWaitForMine(page: Page): Promise<void> {
  await page.getByRole("button", { name: "End turn", exact: true }).click();
  // The bot takes its turn in front of the player, then the table is theirs again.
  await expect(page.getByTestId("turn-status-banner")).toHaveText("Player 1's turn", { timeout: 15_000 });
  await expect(deck(page)).toBeEnabled({ timeout: 15_000 });
}

test("a local game against a bot: keep tickets, draw two cards, end the turn, and the turn comes back", async ({ page }) => {
  await startLocalGame(page);
  await keepStartingTickets(page);

  await expect(page.getByTestId("turn-status-banner")).toHaveText("Player 1's turn");
  await expect(deck(page)).toBeEnabled();
  const before = handSize(await readHand(page));
  expect(before).toBeGreaterThan(0);

  await drawTwoFromDeck(page);
  await expect.poll(async () => handSize(await readHand(page))).toBe(before + 2);
  // Two cards are the whole turn: nothing more can be drawn.
  await expect(deck(page)).toBeDisabled();

  await endTurnAndWaitForMine(page);

  // The bot moved: the line of news above the table tells its move, not the player's.
  const news = page.locator(".tabletop__news");
  await expect(news).not.toBeEmpty();
  await expect(news).not.toContainText("Player 1");

  // The game is saved as it is played: a reload comes back to setup, which offers it.
  await page.reload();
  await page.getByRole("button", { name: "Resume saved game" }).click();
  await expect(page.getByTestId("turn-status-banner")).toHaveText("Player 1's turn");
  expect(handSize(await readHand(page))).toBe(before + 2);
});

/** Open plain routes this hand can pay for, shortest first. Tunnels are left out: their price is not known until the cards turn. */
function affordableRoutes(hand: Record<string, number>, openRouteIds: Set<string>): string[] {
  const locomotives = hand.locomotive ?? 0;
  const best = Math.max(0, ...Object.entries(hand).filter(([face]) => face !== "locomotive").map(([, count]) => count));
  return map.routes
    .filter((route) => route.type === "normal" && openRouteIds.has(route.id))
    .filter((route) => (route.color === "gray" ? best : (hand[route.color] ?? 0)) + locomotives >= route.length)
    .sort((left, right) => left.length - right.length)
    .map((route) => route.id);
}

test("a local game against a bot: draw until a route is affordable, then claim it", async ({ page }) => {
  await startLocalGame(page);
  await keepStartingTickets(page);

  let claimedRouteId: string | null = null;
  // Four cards to start and two more a turn: a pair for a short gray route arrives within a few turns.
  for (let turn = 0; turn < 12 && !claimedRouteId; turn += 1) {
    await expect(deck(page)).toBeEnabled({ timeout: 15_000 });
    const hand = await readHand(page);
    const open = await page.locator(".route-hitbox").evaluateAll((nodes) =>
      nodes.filter((node) => (node.getAttribute("aria-label") ?? "").endsWith(", open")).map((node) => (node.getAttribute("data-testid") ?? "").replace("route-hitbox-", ""))
    );

    for (const routeId of affordableRoutes(hand, new Set(open)).slice(0, 4)) {
      // The keyboard path to a route: it does not depend on where the route lies on screen.
      await page.getByTestId(`route-hitbox-${routeId}`).focus();
      await page.keyboard.press("Enter");
      const panel = page.locator('[data-detail-kind="route"]');
      await expect(panel).toBeVisible();
      const claim = panel.getByRole("button", { name: /^Claim / }).first();
      // A twin of a route already taken is closed at a two-player table: the panel says so and offers nothing.
      if ((await claim.count()) > 0 && (await claim.isEnabled())) {
        await claim.click();
        claimedRouteId = routeId;
        break;
      }
      await page.keyboard.press("Escape");
      await expect(panel).toHaveCount(0);
    }

    if (!claimedRouteId) {
      await drawTwoFromDeck(page);
      await endTurnAndWaitForMine(page);
    }
  }

  expect(claimedRouteId, "no affordable route in 12 turns of drawing").not.toBeNull();
  await expect(page.getByTestId(`route-claim-${claimedRouteId}`)).toBeAttached();
  await expect(page.getByTestId(`route-hitbox-${claimedRouteId}`)).toHaveAttribute("aria-label", /claimed by Player 1$/);
  await endTurnAndWaitForMine(page);
});

test("Play a game now takes a player with a saved game straight back into it", async ({ page }) => {
  await startLocalGame(page);
  await keepStartingTickets(page);
  await drawTwoFromDeck(page);
  const handBefore = handSize(await readHand(page));

  await page.goto("/");
  await page.getByRole("button", { name: /Play a game now/ }).click();

  // The same game, not a new one and not the setup screen: the cards just drawn are still in hand.
  await expect(page.getByRole("heading", { name: "Pass-and-play" })).toHaveCount(0);
  await expect.poll(async () => handSize(await readHand(page))).toBe(handBefore);
});

test("a route can be read while tickets are chosen, without a way to claim it yet", async ({ page }) => {
  await startLocalGame(page);
  await expect(page.getByRole("group", { name: /choose starting tickets/ })).toBeVisible();

  const route = page.locator('[data-nav-id^="route:"]').first();
  await route.focus();
  await route.press("Enter");

  const panel = page.locator(".floating-build-panel");
  await expect(panel).toBeVisible();
  await expect(panel.getByText("Choose your tickets before claiming a route.")).toBeVisible();
  await expect(panel.getByRole("button", { name: /^Claim with/ })).toHaveCount(0);
});

test("after the game the scoreboard can be set aside to read the map, and brought back", async ({ page }) => {
  await startLocalGame(page);
  await keepStartingTickets(page);
  // Reaching the end of a real game takes hundreds of moves; the saved game is moved to its end instead.
  await page.evaluate(() => {
    const key = "hudson-hustle-save-v1";
    const saved = JSON.parse(localStorage.getItem(key) ?? "{}") as { phase?: string };
    saved.phase = "gameOver";
    localStorage.setItem(key, JSON.stringify(saved));
  });
  await page.goto("/local");
  await page.getByRole("button", { name: "Resume saved game" }).click();

  const scoreboard = page.getByRole("region", { name: "Final scoreboard" });
  await expect(scoreboard).toBeVisible();
  await page.getByRole("button", { name: "Look at the map" }).click();
  await expect(scoreboard).toHaveCount(0);

  const route = page.locator('[data-nav-id^="route:"]').first();
  await route.focus();
  await route.press("Enter");
  const panel = page.locator(".floating-build-panel");
  await expect(panel.getByText("The game is over.")).toBeVisible();
  await expect(panel.getByRole("button", { name: /^Claim with/ })).toHaveCount(0);

  // Close the panel first: on a phone it is a sheet over the way back.
  await page.keyboard.press("Escape");
  await expect(panel).toHaveCount(0);
  await page.getByRole("button", { name: "Back to the scores" }).click();
  await expect(scoreboard).toBeVisible();
});
