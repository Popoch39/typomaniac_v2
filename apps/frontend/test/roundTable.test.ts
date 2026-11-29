import { expect, test } from "bun:test";
import { applyEvent, createGame, getResult } from "@repo/typing-engine";
import { roundTable } from "../src/features/duel/round/roundTable.ts";

const idle = getResult(
  applyEvent(
    applyEvent(createGame({ mode: "time", seconds: 1 }, ["cat"]), { type: "start", at: 0 }),
    { type: "tick", at: 1000 },
  ),
);
const resultOf = (wpm: number, rawWpm: number, accuracy: number, consistency: number) => ({
  ...idle,
  wpm,
  rawWpm,
  accuracy,
  consistency,
  history: { ...idle.history, wpm: [wpm - 10, wpm] },
});

test("the table compares WPM, Raw WPM, Accuracy, the Multiplier and Consistency, the Participant's own first, rounded", () => {
  const own = { result: resultOf(103.6, 110.4, 97.2, 81.5), multiplier: 1.07 };
  const opponent = { result: resultOf(98, 101, 94.8, 77), multiplier: 1 };

  expect(roundTable(own, opponent).map(({ label, values }) => ({ label, values }))).toEqual([
    { label: "WPM", values: ["104", "98"] },
    { label: "Raw WPM", values: ["110", "101"] },
    { label: "Accuracy", values: ["97%", "95%"] },
    { label: "Multiplier", values: ["×1.07", "×1.00"] },
    { label: "Consistency", values: ["82%", "77%"] },
  ]);
});

test("each row tells which side is ahead, level when both read the same once rounded", () => {
  const own = { result: resultOf(42.4, 50, 93, 20), multiplier: 1.001 };
  const opponent = { result: resultOf(41.6, 48, 95, 20), multiplier: 1.004 };

  expect(roundTable(own, opponent).map(({ standings }) => standings)).toEqual([
    ["level", "level"],
    ["ahead", "behind"],
    ["behind", "ahead"],
    ["level", "level"],
    ["level", "level"],
  ]);
});
