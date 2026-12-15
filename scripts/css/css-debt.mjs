// Measures how far the stylesheets are from the "tokens only" rule and refuses to let it get worse.
//   node scripts/css/css-debt.mjs            compare against the baseline; exit 1 if any count grew
//   node scripts/css/css-debt.mjs --update   write the current counts as the new baseline; refuses if any count grew
//   node scripts/css/css-debt.mjs --update --allow-growth   record growth on purpose (say why in the commit)
//   node scripts/css/css-debt.mjs --list <metric>   print the offending lines for one metric
// For trying the script on a copy: --source <dir> reads that folder instead of apps/web/src, and
// --baseline <file> reads and writes that file instead of the checked-in baseline.
import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const args = process.argv.slice(2);
const hasFlag = (name) => args.includes(name);
const flagValue = (name) => (args.includes(name) ? args[args.indexOf(name) + 1] : undefined);

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const sourceDir = path.resolve(flagValue("--source") ?? path.join(rootDir, "apps/web/src"));
const stylesDir = path.join(sourceDir, "styles");
const baselinePath = path.resolve(flagValue("--baseline") ?? path.join(rootDir, "scripts/css/css-debt-baseline.json"));
const TOKEN_FILE = "theme.css";

function stripComments(css) {
  return css.replace(/\/\*[\s\S]*?\*\//g, (comment) => comment.replace(/[^\n]/g, " "));
}

function walk(dir, matches, out = []) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      walk(full, matches, out);
    } else if (matches(entry.name)) {
      out.push(full);
    }
  }
  return out;
}

const cssFiles = walk(stylesDir, (name) => name.endsWith(".css"))
  .sort()
  .map((file) => ({ name: path.relative(stylesDir, file), text: stripComments(readFileSync(file, "utf8")) }));
const componentCss = cssFiles.filter((file) => file.name !== TOKEN_FILE);
const tsxText = walk(sourceDir, (name) => /\.tsx?$/.test(name))
  .map((file) => readFileSync(file, "utf8"))
  .join("\n");

/**
 * Reads one stylesheet into its declarations and its rules. A declaration may run over several
 * lines (a gradient, a list of shadows); a rule knows which at-rules and parent rules it sits in.
 */
function parse(file) {
  const declarations = [];
  const rules = [];
  const stack = [];
  let buffer = "";
  let bufferLine = 1;
  let line = 1;
  let parens = 0;
  let quote = null;
  const declare = () => {
    const match = buffer.trim().match(/^(--[\w-]+|[a-z-]+)\s*:\s*([\s\S]+)$/i);
    if (match && stack.length > 0) {
      declarations.push({ file: file.name, line: bufferLine, property: match[1], value: match[2].replace(/\s+/g, " ").trim(), context: stack.map((block) => block.prelude) });
    }
    buffer = "";
  };
  for (const character of file.text) {
    if (character === "\n") line += 1;
    if (buffer.trim() === "" && character.trim() !== "") bufferLine = line;
    if (quote) {
      if (character === quote) quote = null;
      buffer += character;
    } else if (character === '"' || character === "'") {
      quote = character;
      buffer += character;
    } else if (character === "(") {
      parens += 1;
      buffer += character;
    } else if (character === ")") {
      parens -= 1;
      buffer += character;
    } else if (parens > 0) {
      buffer += character;
    } else if (character === "{") {
      const prelude = buffer.replace(/\s+/g, " ").trim();
      if (prelude && !prelude.startsWith("@")) {
        rules.push({ file: file.name, line: bufferLine, selector: prelude, context: stack.map((block) => block.prelude) });
      }
      stack.push({ prelude });
      buffer = "";
    } else if (character === "}") {
      declare();
      stack.pop();
    } else if (character === ";") {
      declare();
    } else {
      buffer += character;
    }
  }
  return { declarations, rules };
}

const parsed = componentCss.map((file) => parse(file));
const everyDeclaration = parsed.flatMap((sheet) => sheet.declarations);
/** Declarations of ordinary properties outside the token file. */
const allDeclarations = everyDeclaration.filter((entry) => !entry.property.startsWith("--"));
/** Custom properties declared outside the token file: tokens in all but address. */
const customDeclarations = everyDeclaration.filter((entry) => entry.property.startsWith("--"));

/**
 * Selectors written more than once in the same place in a file: at the top level, or inside the
 * same at-rule (two `@media (max-width: 760px)` blocks count as one place). Keyframe steps are
 * not selectors and are left out.
 */
function repeatedSelectors(rules) {
  const seen = new Set();
  const repeated = [];
  for (const rule of rules) {
    if (rule.context.some((prelude) => /^@(-webkit-)?keyframes\b/.test(prelude))) continue;
    const place = rule.context.join(" > ");
    const key = `${place} || ${rule.selector}`;
    if (seen.has(key)) repeated.push(`${rule.file}:${rule.line} ${place ? `[${place}] ` : ""}${rule.selector.slice(0, 80)}`);
    seen.add(key);
  }
  return repeated;
}

const LEGACY_COLOR = /#[0-9a-f]{3,8}\b|\b(rgba?|hsla?)\(/i;
const LITERAL_OKLCH = /\boklch\(\s*[\d.]/i;
// The reduced-motion rule is the one place a time is written out on purpose.
const isMotion = (entry) => /^(transition|animation)(-duration)?$/.test(entry.property) && !entry.context.some((prelude) => prelude.includes("prefers-reduced-motion"));
/** A time that is not zero, written out instead of taken from a --duration-* token. */
const LITERAL_TIME = /(?<![\w.-])(?!0m?s\b)\d*\.?\d+m?s\b/;
const LITERAL_EASING = /\b(cubic-bezier|steps)\(|(?<![\w-])(ease|ease-in|ease-out|ease-in-out|linear)(?![\w-])/;
/** The value with every var(...) taken out, so a token's fallback does not count as a literal. */
const withoutVars = (value) => {
  let out = value;
  while (/var\([^()]*\)/.test(out)) out = out.replace(/var\([^()]*\)/g, "");
  return out;
};

const definedTokens = new Set();
for (const file of cssFiles) {
  for (const match of file.text.matchAll(/(--[a-z0-9-]+)\s*:/gi)) {
    definedTokens.add(match[1]);
  }
}
for (const match of tsxText.matchAll(/["'`](--[a-z0-9-]+)["'`]/gi)) {
  definedTokens.add(match[1]); // set from React via inline style
}

const usedTokens = new Map();
for (const file of cssFiles) {
  file.text.split("\n").forEach((lineText, index) => {
    for (const match of lineText.matchAll(/var\(\s*(--[a-z0-9-]+)\s*(,)?/gi)) {
      const uses = usedTokens.get(match[1]) ?? [];
      uses.push({ file: file.name, line: index + 1, hasFallback: Boolean(match[2]) });
      usedTokens.set(match[1], uses);
    }
  });
}
for (const match of tsxText.matchAll(/var\(\s*(--[a-z0-9-]+)/gi)) {
  if (!usedTokens.has(match[1])) usedTokens.set(match[1], []);
}

const themeTokens = new Set([...cssFiles.find((file) => file.name === TOKEN_FILE).text.matchAll(/(--[a-z0-9-]+)\s*:/gi)].map((match) => match[1]));

const where = (entry) => `${entry.file}:${entry.line}`;
const metrics = {
  // A var() with no definition and no fallback makes the whole declaration invalid, silently.
  undefinedTokens: [...usedTokens.entries()]
    .filter(([token]) => !definedTokens.has(token))
    .flatMap(([token, uses]) => uses.filter((use) => !use.hasFallback).map((use) => `${where(use)} ${token}`)),
  unusedTokens: [...themeTokens].filter((token) => !usedTokens.has(token)).map((token) => `${TOKEN_FILE} ${token}`),
  important: allDeclarations.filter((entry) => entry.value.includes("!important")).map((entry) => `${where(entry)} ${entry.property}`),
  // Colours are written in OKLCH; hex and rgb() are not allowed back in at all.
  legacyColors: allDeclarations
    .filter((entry) => LEGACY_COLOR.test(entry.value))
    .map((entry) => `${where(entry)} ${entry.property}: ${entry.value}`),
  literalColors: allDeclarations
    .filter((entry) => LITERAL_OKLCH.test(entry.value))
    .map((entry) => `${where(entry)} ${entry.property}: ${entry.value}`),
  // A custom property declared outside theme.css with a colour written into it is a literal colour
  // by another name, and a token the token file does not know about.
  customPropertyColors: customDeclarations
    .filter((entry) => LITERAL_OKLCH.test(entry.value) || LEGACY_COLOR.test(entry.value))
    .map((entry) => `${where(entry)} ${entry.property}: ${entry.value}`),
  literalFontWeights: allDeclarations
    // A range of two weights is only valid in @font-face, where it describes the file, not a style.
    .filter((entry) => entry.property === "font-weight" && /^\d/.test(entry.value) && !/^\d+\s+\d+$/.test(entry.value))
    .map((entry) => `${where(entry)} ${entry.value}`),
  literalFontSizes: allDeclarations
    .filter((entry) => entry.property === "font-size" && /^[\d.]/.test(entry.value))
    .map((entry) => `${where(entry)} ${entry.value}`),
  literalRadii: allDeclarations
    .filter((entry) => entry.property.endsWith("radius") && /\d+(px|rem)/.test(entry.value) && !entry.value.includes("var("))
    .map((entry) => `${where(entry)} ${entry.value}`),
  literalZIndex: allDeclarations
    .filter((entry) => entry.property === "z-index" && /^-?\d/.test(entry.value))
    .map((entry) => `${where(entry)} ${entry.value}`),
  literalSpacing: allDeclarations
    .filter((entry) => /^(gap|row-gap|column-gap|padding|margin)(-|$)/.test(entry.property) && /\b[3-9]px|\b\d{2,}px/.test(entry.value) && !entry.value.includes("var("))
    .map((entry) => `${where(entry)} ${entry.property}: ${entry.value}`),
  // Tints are mixed in OKLCH; a mix in sRGB drifts in hue and is not allowed to spread.
  srgbMixes: allDeclarations.filter((entry) => /color-mix\(\s*in\s+srgb/i.test(entry.value)).map((entry) => `${where(entry)} ${entry.property}`),
  // A token reached only through a fallback is a token nobody defined: the fallback is all that ever applies.
  fallbackOnlyTokens: [...usedTokens.entries()]
    .filter(([token, uses]) => !definedTokens.has(token) && uses.some((use) => use.hasFallback))
    .map(([token, uses]) => `${where(uses.find((use) => use.hasFallback))} ${token}`),
  // One rule per selector per file.
  duplicateSelectors: parsed.flatMap((sheet) => repeatedSelectors(sheet.rules)),
  // Motion takes its times from --duration-* and its curves from --easing-*.
  literalDurations: allDeclarations
    .filter((entry) => isMotion(entry) && LITERAL_TIME.test(withoutVars(entry.value)))
    .map((entry) => `${where(entry)} ${entry.property}: ${entry.value}`),
  literalEasings: allDeclarations
    .filter((entry) => /^(transition|animation)(-timing-function)?$/.test(entry.property) && LITERAL_EASING.test(withoutVars(entry.value)))
    .map((entry) => `${where(entry)} ${entry.property}: ${entry.value}`),
  transitionAll: allDeclarations
    .filter((entry) => entry.property === "transition" && /^all\b/.test(entry.value))
    .map((entry) => `${where(entry)}`)
};

const counts = Object.fromEntries(Object.entries(metrics).map(([name, entries]) => [name, entries.length]));

if (hasFlag("--list")) {
  const metric = flagValue("--list");
  if (!metrics[metric]) {
    console.error(`Unknown metric. Choose one of: ${Object.keys(metrics).join(", ")}`);
    process.exit(2);
  }
  console.log(metrics[metric].join("\n"));
  process.exit(0);
}

let baseline = {};
try {
  baseline = JSON.parse(readFileSync(baselinePath, "utf8"));
} catch (error) {
  if (error.code !== "ENOENT" || !hasFlag("--update")) throw error;
}
// A metric the baseline has never recorded is new to the script, not new debt: it starts at whatever it finds.
const grew = Object.entries(counts).filter(([name, count]) => name in baseline && count > baseline[name]);
const unrecorded = Object.keys(counts).filter((name) => !(name in baseline));
const shrank = Object.entries(counts).filter(([name, count]) => name in baseline && count < baseline[name]);
const growth = grew.map(([name, count]) => `${name} ${baseline[name]} → ${count}`).join(", ");

if (hasFlag("--update")) {
  if (grew.length > 0 && !hasFlag("--allow-growth")) {
    console.error(`Not updated. CSS debt grew: ${growth}.`);
    console.error("The baseline only moves down. Fix the lines (node scripts/css/css-debt.mjs --list <metric>), or record the growth on purpose with --update --allow-growth.");
    process.exit(1);
  }
  writeFileSync(baselinePath, `${JSON.stringify(counts, null, 2)}\n`);
  console.log(grew.length > 0 ? `CSS debt baseline updated, with growth allowed (${growth}):` : "CSS debt baseline updated:", counts);
  process.exit(0);
}

for (const [name, count] of Object.entries(counts)) {
  console.log(`${name.padEnd(22)} ${String(count).padStart(5)}  (baseline ${baseline[name] ?? "not recorded"})`);
}
if (unrecorded.length > 0) {
  console.error(`\nThe baseline has no count for: ${unrecorded.join(", ")}. Record it with: pnpm css:debt --update`);
  process.exit(1);
}
if (grew.length > 0) {
  console.error(`\nCSS debt grew: ${growth}.`);
  console.error("Use a token from theme.css instead. To see the lines: node scripts/css/css-debt.mjs --list <metric>");
  process.exit(1);
}
if (shrank.length > 0) {
  console.log(`\nDebt went down (${shrank.map(([name]) => name).join(", ")}). Lock it in with: pnpm css:debt --update`);
}
