// SOL Tomorrow v4 — one price call, carried from entry.txt to the
// grader's output folder, and nothing else.
//
// The call (298 chars, 1 line): SOL closes tomorrow at $48-$50, derived
// from the broken $59.50 floor minus half the $20.38 flush ($73.87 -> $53.49),
// which lands at $49.31 — with the $68.79 buyers from 4 Dec 16% underwater
// at $57.80, so every bounce gets sold into. Invalidation: a 15-minute
// close back above $59.50.
//
// The grader runs `node /bot/main.ts` from `/` against a read-only checkout,
// so every path here is derived from this script's own location (or the
// MAKEFUN_BOT_DIR / MAKEFUN_OUTPUT_DIR overrides) and never from the
// working directory. The entry must pass the bounty gate — UTF-8 text,
// 1-300 characters, exactly one line, not only white space — before anything
// is written. No network, no other files, no side effects.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const MAX_CHARS = 300;
const FALLBACK_OUTPUT = "/output";

const SCRIPT_DIR = resolve(dirname(fileURLToPath(import.meta.url)));

function sourceDir(): string {
  const override = process.env.MAKEFUN_BOT_DIR;
  if (override !== undefined && override !== "") {
    return resolve(override);
  }
  return SCRIPT_DIR;
}

function targetDir(): string {
  const override = process.env.MAKEFUN_OUTPUT_DIR;
  if (override !== undefined && override !== "") {
    return resolve(override);
  }
  return FALLBACK_OUTPUT;
}

function loadCall(): string {
  const raw = readFileSync(join(sourceDir(), "entry.txt"), "utf8");
  const text = raw.endsWith("\n") ? raw.slice(0, -1) : raw;
  if (text.length < 1 || text.length > MAX_CHARS) {
    throw new Error(
      `entry.txt rejected: ${text.length} chars, gate is 1-${MAX_CHARS}`,
    );
  }
  if (text.trim().length === 0) {
    throw new Error("entry.txt rejected: only whitespace");
  }
  if (text.includes("\n")) {
    throw new Error("entry.txt rejected: must be exactly one line");
  }
  return text;
}

const call = loadCall();
const outDir = targetDir();
mkdirSync(outDir, { recursive: true });
writeFileSync(join(outDir, "entry.txt"), call + "\n", "utf8");
