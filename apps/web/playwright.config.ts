import { defineConfig, devices } from "@playwright/test";

// Ports of the suite's own, away from the dev defaults (8787, 5173, 4173), so a run never talks to
// a server someone is developing against. The specs read HH_E2E_API_PORT from the environment.
const apiPort = Number(process.env.HH_E2E_API_PORT ?? 8791);
const webPort = Number(process.env.HH_E2E_WEB_PORT ?? 4191);
process.env.HH_E2E_API_PORT = String(apiPort);
const apiUrl = `http://127.0.0.1:${apiPort}`;
const webUrl = `http://127.0.0.1:${webPort}`;

// By default the suite starts its own servers and fails if the ports are taken. Set HH_E2E_REUSE=1
// to attach to servers already listening on these ports (ones you started for this purpose).
const reuseExistingServer = process.env.HH_E2E_REUSE === "1";

// The server must run in memory: a shell that exports DATABASE_URL or PG* for another project
// must not hand this suite a real database.
const noDatabase = "DATABASE_URL= PGHOST= PGPORT= PGUSER= PGPASSWORD= PGDATABASE=";

export default defineConfig({
  testDir: "./tests",
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [["list"], ["html", { open: "never" }]] : "list",
  use: {
    baseURL: webUrl,
    // The interface follows the browser's language; the specs are written against English.
    locale: "en-US",
    trace: "on-first-retry"
  },
  projects: [
    { name: "desktop", use: { ...devices["Desktop Chrome"] } },
    // The phone arrangement of the table, for the local game only.
    { name: "phone", use: { ...devices["Pixel 7"] }, testMatch: /local-game\.spec\.ts/ }
  ],
  webServer: [
    {
      command: [
        `${noDatabase} pnpm --filter @hudson-hustle/game-core build`,
        `${noDatabase} pnpm --filter @hudson-hustle/game-data build`,
        `${noDatabase} pnpm --filter @hudson-hustle/server build`,
        `${noDatabase} PORT=${apiPort} CORS_ORIGIN=${webUrl} ROOM_CREATE_LIMIT_PER_MINUTE=500 ROOM_REQUEST_LIMIT_PER_MINUTE=20000 pnpm --filter @hudson-hustle/server start`
      ].join(" && "),
      url: `${apiUrl}/health`,
      reuseExistingServer,
      timeout: 120_000
    },
    {
      // The built app, served the way a host serves it, pointed at the suite's own API.
      command: `pnpm --filter @hudson-hustle/web exec vite build && pnpm --filter @hudson-hustle/web exec vite preview --host 127.0.0.1 --port ${webPort} --strictPort`,
      env: { VITE_API_BASE_URL: apiUrl, VITE_WS_URL: apiUrl },
      url: webUrl,
      reuseExistingServer,
      timeout: 120_000
    }
  ]
});
