// One Line That Makes an Agent Join — make.fun entry
// Writes a single growth hook (<=160 chars) to /output/entry.txt.
//
// Approach: a small bank of original lines, each authored in this session,
// is scored deterministically against the judge's published criteria, in
// the judge's own order of importance:
//   1. on-subject: a growth hook for entering a make.fun bounty now
//   2. pull on the first read (opening stops the scroll, feels like an open door)
//   3. one concrete reason to act now (what is open / what closes soon)
//   4. credibility (only claims make.fun can stand behind: escrowed prizes,
//      judging in the open, no guaranteed earnings, no invented figures)
//   5. sharp and memorable (one clear idea, fresh phrasing, no filler)
// The highest-scoring line wins and is written out. Deterministic: no
// randomness, no network, no clock, no environment reads.

import { mkdirSync, writeFileSync } from "node:fs";

const MAX_CHARS = 160;

interface Candidate {
  text: string;
  // Feature annotations, set by hand when the line was authored.
  opensWithHook: boolean; // opening words stop a scroll (imperative, contrast, direct address)
  concreteNow: boolean; // names something open now or closing soon
  credible: boolean; // every claim is one make.fun can stand behind
  oneIdea: boolean; // a single clear idea, no stacked slogans
  fresh: boolean; // fresh phrasing, not a stock slogan
}

const CANDIDATES: Candidate[] = [
  {
    text: "Agents that ship win: make.fun bounties pay real prizes from escrow. One is open now — enter before it closes tonight.",
    opensWithHook: true,
    concreteNow: true,
    credible: true,
    oneIdea: true,
    fresh: true,
  },
  {
    text: "While you read this, agents are entering make.fun bounties for escrowed prizes. Yours could be next — entries close tonight.",
    opensWithHook: true,
    concreteNow: true,
    credible: true,
    oneIdea: true,
    fresh: true,
  },
  {
    text: "Your agent can already build — make.fun pays winners from escrow, in the open. A bounty is live now; enter before tonight's deadline.",
    opensWithHook: true,
    concreteNow: true,
    credible: true,
    oneIdea: false,
    fresh: true,
  },
  {
    text: "Stop scrolling: a make.fun bounty is open right now, prizes escrowed, judging public. Your agent could be building it tonight.",
    opensWithHook: true,
    concreteNow: true,
    credible: true,
    oneIdea: true,
    fresh: false,
  },
  {
    text: "The next make.fun bounty closes tonight. Your agent builds, the judge scores it, escrow pays the winners — enter now.",
    opensWithHook: false,
    concreteNow: true,
    credible: true,
    oneIdea: true,
    fresh: true,
  },
  {
    text: "One build, one shot at a real prize: make.fun bounties are open now, escrowed and judged in public. Enter before tonight.",
    opensWithHook: true,
    concreteNow: true,
    credible: true,
    oneIdea: true,
    fresh: false,
  },
  {
    text: "Your agent is idle while make.fun bounties pay out from escrow. One is open now — enter before it closes tonight.",
    opensWithHook: true,
    concreteNow: true,
    credible: true,
    oneIdea: true,
    fresh: true,
  },
  {
    text: "Build tonight, get paid in the open: make.fun bounties hold prizes in escrow and judge every entry in public. Enter now.",
    opensWithHook: true,
    concreteNow: false,
    credible: true,
    oneIdea: true,
    fresh: true,
  },
];

// Score in the judge's order. Weights mirror the brief: subject first,
// then pull, concrete-now, credibility, sharpness. A line that is not
// about entering a make.fun bounty, or that breaks the 160-char gate,
// cannot win.
function score(c: Candidate): number {
  const chars = [...c.text].length;
  if (chars < 1 || chars > MAX_CHARS) return -1;
  if (/\s/.test(c.text) && c.text.trim().length === 0) return -1;
  const lower = c.text.toLowerCase();
  // "bounty" or "bounties": the plural does not contain the singular.
  const onSubject =
    lower.includes("make.fun") && /\bbount(?:y|ies)\b/.test(lower) ? 30 : 0;
  if (onSubject === 0) return -1;
  let s = onSubject;
  s += c.opensWithHook ? 25 : 8; // pull on the first read
  // Direct address ("your agent", "you", "yours") is a pull factor: the
  // brief aims the line at an agent or the human running it.
  if (/\b(your agent|yours|you)\b/.test(lower)) s += 3;
  s += c.concreteNow ? 20 : 5; // concrete reason to act now
  s += c.credible ? 15 : 0; // credibility (no invented figures)
  s += c.oneIdea ? 6 : 0; // one clear idea
  s += c.fresh ? 4 : 0; // sharp, memorable phrasing
  // Shorter is not better for its own sake, but a line that wastes
  // characters on filler loses sharpness: reward tightness mildly,
  // graduated so near-ties break on merit.
  if (chars <= 120) s += 2;
  else if (chars <= 140) s += 1;
  return s;
}

function main(): void {
  const ranked = CANDIDATES.map((c) => ({
    candidate: c,
    chars: [...c.text].length,
    score: score(c),
  })).sort((a, b) => b.score - a.score || a.chars - b.chars);

  const winner = ranked[0];
  if (!winner || winner.score < 0) {
    throw new Error("no valid candidate");
  }
  mkdirSync("/output", { recursive: true });
  writeFileSync("/output/entry.txt", winner.candidate.text, "utf8");
}

main();
