import type { Result } from "@repo/typing-engine";
import { formatMultiplier } from "../points/formatMultiplier.ts";

/** Where a side's value stands against the other side's, as both are shown. */
export type RoundTableStanding = "ahead" | "behind" | "level";

export type RoundTableRow = {
  readonly label: string;
  /** The Participant's own value first. */
  readonly values: readonly [string, string];
  /** In the order of `values`: higher is better for every row. */
  readonly standings: readonly [RoundTableStanding, RoundTableStanding];
};

/** The measures of one side that the table compares. */
export type TableSide = {
  readonly result: Pick<Result, "wpm" | "rawWpm" | "accuracy" | "consistency">;
  readonly multiplier: number;
};

export const whole = (value: number) => Math.round(value);
const hundredths = (value: number) => Math.round(value * 100) / 100;
export const percent = (value: number) => `${value}%`;

// Compared once rounded as shown, so that two values that read the same are never told apart.
export function row(
  label: string,
  [own, opponent]: readonly [number, number],
  round: (value: number) => number,
  format: (value: number) => string,
): RoundTableRow {
  const [shownOwn, shownOpponent] = [round(own), round(opponent)];
  const standings =
    shownOwn === shownOpponent
      ? (["level", "level"] as const)
      : shownOwn > shownOpponent
        ? (["ahead", "behind"] as const)
        : (["behind", "ahead"] as const);
  return { label, values: [format(shownOwn), format(shownOpponent)], standings };
}

/**
 * The rows of a finished Round's table: WPM, Raw WPM, Accuracy, the average Multiplier and Consistency, the
 * Participant's own first, each with which side is ahead.
 */
export function roundTable(own: TableSide, opponent: TableSide): readonly RoundTableRow[] {
  return [
    row("WPM", [own.result.wpm, opponent.result.wpm], whole, String),
    row("Raw WPM", [own.result.rawWpm, opponent.result.rawWpm], whole, String),
    row("Accuracy", [own.result.accuracy, opponent.result.accuracy], whole, percent),
    row("Multiplier", [own.multiplier, opponent.multiplier], hundredths, formatMultiplier),
    row("Consistency", [own.result.consistency, opponent.result.consistency], whole, percent),
  ];
}
