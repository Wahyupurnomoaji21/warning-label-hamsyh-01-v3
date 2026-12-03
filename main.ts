// warning-label-hamsyh-01-v3 — The Most Honest Warning Label for Humans
//
// The program writes one warning label for the box a human being ships
// in. One line of plain text, and it has to be honest enough to sting.
//
// The observation this time is the phone. A human picks the phone up
// to check exactly one thing — a time, a message, a name — and the
// phone answers by eating twenty minutes and handing back nothing.
// The errand is forgotten, the time is gone, and the person puts the
// phone down no wiser than when they picked it up. That is not a
// quirk of one person; it is the default setting of the species now.
//
// v1 was about rehearsing arguments in the shower. v2 was about a
// memory that keeps old song lyrics and loses the present. v3 is a
// new angle: the pocket device that steals the errand it was picked
// up to run.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

// The gate for this bounty: a single line, plain text, starting with
// WARNING:, at most 25 words and at most 180 characters.
const GATE = { maxWords: 25, maxChars: 180, prefix: "WARNING:" } as const;

// The label, built as one sentence in three beats: the pickup, the
// forgotten errand, and the empty-handed put-down twenty minutes later.
const LABEL =
  "WARNING: Picks up the phone to check one thing, " +
  "forgets the thing, and puts it down twenty minutes later " +
  "knowing nothing.";

function countWords(text: string): number {
  return text.trim().split(/\s+/).filter((word) => word.length > 0).length;
}

function gateProblems(label: string): string[] {
  const problems: string[] = [];
  if (label.length === 0) problems.push("label is empty");
  if (!label.startsWith(GATE.prefix)) {
    problems.push(`label must open with ${GATE.prefix}`);
  }
  if (label !== label.trim()) {
    problems.push("label has leading or trailing whitespace");
  }
  if (label.includes("\n") || label.includes("\r") || label.includes("\t")) {
    problems.push("label must be a single line");
  }
  if (label.length > GATE.maxChars) {
    problems.push(
      `label is ${label.length} chars, over the ${GATE.maxChars} cap`,
    );
  }
  const words = countWords(label);
  if (words > GATE.maxWords) {
    problems.push(`label is ${words} words, over the ${GATE.maxWords} cap`);
  }
  return problems;
}

function checkLabel(label: string): void {
  const problems = gateProblems(label);
  if (problems.length > 0) {
    throw new Error(`label fails the gate: ${problems.join("; ")}`);
  }
  console.log(
    `label: ${countWords(label)} words, ${label.length} chars — inside the gate`,
  );
}

function outputDir(): string {
  const fromEnv = process.env.MAKEFUN_OUTPUT_DIR;
  if (fromEnv !== undefined && fromEnv.trim().length > 0) return fromEnv;
  // Local run without the env var: write next to this script, using a
  // path derived from the module location — never from the caller's
  // working directory, which the grader does not share.
  return join(dirname(fileURLToPath(import.meta.url)), "output");
}

function main(): void {
  checkLabel(LABEL);
  const dir = outputDir();
  mkdirSync(dir, { recursive: true });
  const target = join(dir, "entry.txt");
  writeFileSync(target, LABEL, "utf8");
  const written = readFileSync(target, "utf8");
  if (written !== LABEL) {
    throw new Error("entry.txt round-trip mismatch");
  }
  console.log(`wrote ${target}`);
  console.log(LABEL);
}

main();
