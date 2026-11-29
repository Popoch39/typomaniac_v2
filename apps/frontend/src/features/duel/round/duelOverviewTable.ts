import { type RoundTableRow, row, roundTable, type TableSide, whole } from "./roundTable.ts";

type OverviewSide = TableSide & { readonly points: number };

type OverviewRound = {
  /** The Participant's own side first. */
  readonly sides: readonly OverviewSide[];
};

const average = (values: readonly number[]) =>
  values.length === 0 ? 0 : values.reduce((sum, value) => sum + value, 0) / values.length;

// Every Round lasts as long, so the plain average of a measure weighs each second of the Duel alike.
function averageSide(sides: readonly OverviewSide[]): TableSide {
  const of = (measure: (side: OverviewSide) => number) => average(sides.map(measure));
  return {
    result: {
      wpm: of((side) => side.result.wpm),
      rawWpm: of((side) => side.result.rawWpm),
      accuracy: of((side) => side.result.accuracy),
      consistency: of((side) => side.result.consistency),
    },
    multiplier: of((side) => side.multiplier),
  };
}

const total = (sides: readonly OverviewSide[]) => sides.reduce((sum, side) => sum + side.points, 0);

/**
 * The rows of the Duel overview's table: the measures of a Round's table averaged over the finished
 * Rounds, then the Points of all of them added up, the Participant's own first.
 */
export function duelOverviewTable(rounds: readonly OverviewRound[]): readonly RoundTableRow[] {
  const own = rounds.flatMap(({ sides }) => sides.slice(0, 1));
  const opponent = rounds.flatMap(({ sides }) => sides.slice(1, 2));
  return [
    ...roundTable(averageSide(own), averageSide(opponent)),
    row("Total Points", [total(own), total(opponent)], whole, String),
  ];
}
