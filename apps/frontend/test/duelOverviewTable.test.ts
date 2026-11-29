import { expect, test } from "bun:test";
import { duelOverviewTable } from "../src/features/duel/round/duelOverviewTable.ts";

const side = (
  wpm: number,
  rawWpm: number,
  accuracy: number,
  consistency: number,
  multiplier: number,
  points: number,
) => ({ result: { wpm, rawWpm, accuracy, consistency }, multiplier, points });

const rounds = [
  { sides: [side(80, 85, 95, 70, 1.04, 700), side(70, 72, 98, 75, 1.02, 650)] },
  { sides: [side(90, 96, 97, 80, 1.06, 850), side(76, 80, 96, 79, 1, 700)] },
];

test("the Duel overview averages each measure over the Rounds and adds up the Points, the Participant's own first", () => {
  expect(duelOverviewTable(rounds).map(({ label, values }) => ({ label, values }))).toEqual([
    { label: "WPM", values: ["85", "73"] },
    { label: "Raw WPM", values: ["91", "76"] },
    { label: "Accuracy", values: ["96%", "97%"] },
    { label: "Multiplier", values: ["×1.05", "×1.01"] },
    { label: "Consistency", values: ["75%", "77%"] },
    { label: "Total Points", values: ["1550", "1350"] },
  ]);
});

test("each row of the Duel overview tells which side is ahead over the whole Duel", () => {
  expect(duelOverviewTable(rounds).map(({ standings }) => standings)).toEqual([
    ["ahead", "behind"],
    ["ahead", "behind"],
    ["behind", "ahead"],
    ["ahead", "behind"],
    ["behind", "ahead"],
    ["ahead", "behind"],
  ]);
});
