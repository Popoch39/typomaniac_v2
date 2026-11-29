import { DUEL_GAME_CONFIG } from "@repo/duel-engine";
import { type DetailsChart, PLOT, TIME_LABEL_OFFSET } from "./detailsChart.ts";
import { drawnCurves } from "./drawnCurves.ts";
import { wpmChart } from "./wpmChart.ts";
import { wpmGridlines } from "./wpmGridlines.ts";

type OverviewChartSide = {
  readonly name: string;
  /** The WPM of each finished Round's Result with its WPM history, in order. */
  readonly rounds: readonly { readonly wpm: number; readonly history: readonly number[] }[];
};

// Every Round lasts as long, so the plain average weighs each second of the Duel alike.
const averageWpm = ({ rounds }: OverviewChartSide) =>
  rounds.length === 0 ? 0 : rounds.reduce((sum, { wpm }) => sum + wpm, 0) / rounds.length;

// A history shorter than the Round, which a Round never leaves but nothing types out, is held at
// its last value so that the Rounds after it still start where their divider is drawn.
function fitToRound(history: readonly number[], seconds: number): readonly number[] {
  const fill = history.at(-1) ?? 0;
  return Array.from({ length: seconds }, (_, index) => history[index] ?? fill);
}

/**
 * The WPM chart of the Duel overview, from both sides, the Participant's own first: the WPM
 * histories of every finished Round put end to end, a divider between two Rounds and a label under
 * each.
 */
export function duelOverviewChart([own, opponent]: readonly [
  OverviewChartSide,
  OverviewChartSide,
]): DetailsChart {
  const { seconds } = DUEL_GAME_CONFIG;
  const roundCount = Math.max(own.rounds.length, opponent.rounds.length, 1);
  const joined = (side: OverviewChartSide) =>
    side.rounds.flatMap(({ history }) => fitToRound(history, seconds));
  const chart = wpmChart([joined(own), joined(opponent)], {
    width: PLOT.width,
    height: PLOT.height,
    seconds: seconds * roundCount,
  });
  const roundWidth = PLOT.width / roundCount;
  return {
    plot: PLOT,
    label: `WPM over the Duel: ${own.name} ${Math.round(averageWpm(own))}, ${opponent.name} ${Math.round(averageWpm(opponent))}`,
    gridlines: wpmGridlines(chart.scale, PLOT.height),
    times: [],
    rounds: Array.from({ length: roundCount }, (_, index) => ({
      label: `R${index + 1}`,
      x: (index + 0.5) * roundWidth,
    })),
    dividers: Array.from({ length: roundCount - 1 }, (_, index) => (index + 1) * roundWidth),
    timeLabelY: PLOT.top + PLOT.height + TIME_LABEL_OFFSET,
    curves: drawnCurves(chart),
  };
}
