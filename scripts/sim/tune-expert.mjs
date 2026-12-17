// Tunes the expert bot by self-play against the hard bot, one number at a time.
//   pnpm --filter @hudson-hustle/game-core build && pnpm --filter @hudson-hustle/game-data build
//   node scripts/sim/tune-expert.mjs --maps all --games 120 --rounds 3 --out tuning.json
// Each round tries every tunable number at ×0.5, ×0.75, ×1.25 and ×1.5 and keeps a change only when
// it lifts the objective by more than 0.01: expert's win share at two seats, plus half its win share
// at four seats (expert, hard, hard, hard). Every candidate plays the same seeds, all from 1–5000,
// so tuning never sees the acceptance seeds. Copy the printed tuning into `expertTuning` by hand.
import { spawn } from "node:child_process";
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { expertTuning } from "../../packages/game-core/dist/index.js";
import { hudsonHustleReleasedConfigs } from "../../packages/game-data/dist/index.js";

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const sim = path.join(rootDir, "scripts/sim/balance-sim.mjs");
const steps = [0.5, 0.75, 1.25, 1.5];
const SEED_START = 1;
const SEED_LIMIT = 5000;

function readArgs(argv) {
  const args = { maps: "all", games: 120, rounds: 3, out: path.join(tmpdir(), "expert-tuning.json") };
  for (let index = 0; index < argv.length; index += 1) {
    const value = argv[index + 1];
    if (argv[index] === "--maps") args.maps = value;
    if (argv[index] === "--games") args.games = Number(value);
    if (argv[index] === "--rounds") args.rounds = Number(value);
    if (argv[index] === "--out") args.out = path.resolve(value);
  }
  return args;
}

/** Expert's win share in one simulator run, as a fraction. */
function runShare(config, tiers, games, tuningFile) {
  return new Promise((resolve, reject) => {
    const child = spawn(process.execPath, [sim, "--config", config, "--duel", tiers, "--seeds", String(games), "--seed-start", String(SEED_START), "--expert-tuning", tuningFile]);
    let output = "";
    child.stdout.on("data", (chunk) => (output += chunk));
    child.stderr.on("data", (chunk) => (output += chunk));
    child.on("close", () => {
      const row = output.split("\n").find((line) => line.startsWith("  | expert |"));
      if (!row) {
        reject(new Error(`No result for ${config} ${tiers}:\n${output}`));
        return;
      }
      resolve(Number(row.split("|")[5].trim().replace("%", "")) / 100);
    });
  });
}

let fileCount = 0;
const workDir = mkdtempSync(path.join(tmpdir(), "tune-expert-"));

async function objective(tuning, maps, games) {
  const file = path.join(workDir, `candidate-${fileCount++}.json`);
  writeFileSync(file, JSON.stringify(tuning));
  const twoSeat = await Promise.all(maps.map((map) => runShare(map, "expert,hard", games, file)));
  const fourSeat = await Promise.all(maps.map((map) => runShare(map, "expert,hard,hard,hard", Math.max(1, Math.floor(games / 2)), file)));
  const mean = (values) => values.reduce((sum, value) => sum + value, 0) / values.length;
  return mean(twoSeat) + 0.5 * mean(fourSeat);
}

/**
 * Keys worth tuning: finite, non-zero numbers that some switched-on feature reads. A switched-off
 * feature stays off, and the numbers only it reads are left alone.
 */
function tunableKeys(tuning) {
  const tempoOn = tuning.rushLengthBonus > 0 || Number.isFinite(tuning.trailToStall);
  const readOnlyBy = {
    leadToRush: tuning.rushLengthBonus > 0,
    rivalTicketValue: tempoOn,
    denyBlindDemand: tuning.denyBlindDemand <= 1,
    tunnelCushionByUnseen: false
  };
  return Object.keys(tuning).filter(
    (key) => typeof tuning[key] === "number" && Number.isFinite(tuning[key]) && tuning[key] !== 0 && readOnlyBy[key] !== false
  );
}

const args = readArgs(process.argv.slice(2));
if (args.games > SEED_LIMIT) {
  throw new Error(`--games may not exceed ${SEED_LIMIT}: tuning seeds stop there.`);
}
const maps = args.maps === "all" ? hudsonHustleReleasedConfigs.map((summary) => summary.configId) : args.maps.split(",");
// JSON cannot hold Infinity; the simulator's override fills any key left out from the default tuning.
const serialisable = (tuning) => Object.fromEntries(Object.entries(tuning).filter(([, value]) => Number.isFinite(value)));

let best = { ...expertTuning };
let bestScore = await objective(serialisable(best), maps, args.games);
console.log(`start: objective ${bestScore.toFixed(4)}`);
for (let round = 1; round <= args.rounds; round += 1) {
  for (const key of tunableKeys(best)) {
    const integer = Number.isInteger(best[key]);
    const current = best[key];
    const values = [...new Set(steps.map((step) => (integer ? Math.max(1, Math.round(current * step)) : Number((current * step).toFixed(4)))))];
    for (const value of values) {
      if (value === best[key]) continue;
      const candidate = { ...best, [key]: value };
      const score = await objective(serialisable(candidate), maps, args.games);
      const kept = score > bestScore + 0.01;
      console.log(`round ${round} ${key}=${value}: ${score.toFixed(4)}${kept ? "  kept" : ""}`);
      if (kept) {
        best = candidate;
        bestScore = score;
      }
    }
  }
  console.log(`after round ${round}: objective ${bestScore.toFixed(4)}`);
  console.log(JSON.stringify(serialisable(best)));
  writeFileSync(args.out, `${JSON.stringify(serialisable(best), null, 2)}\n`);
}
