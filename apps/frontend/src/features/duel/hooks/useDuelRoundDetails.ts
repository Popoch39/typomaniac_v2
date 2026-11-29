import { useState } from "react";
import { detailsChart } from "../chart/detailsChart.ts";
import { duelOverviewChart } from "../chart/duelOverviewChart.ts";
import { duelOverviewTable } from "../round/duelOverviewTable.ts";
import { roundList } from "../round/roundList.ts";
import { type RoundPipState, roundPips } from "../round/roundPips.ts";
import { ownRoundScore } from "../round/roundScore.ts";
import { roundTable } from "../round/roundTable.ts";
import { useDuelStore } from "../store/useDuelStore.ts";
import { useDuelRounds } from "./useDuelRounds.ts";

/** What the details band shows: the Duel overview, or the finished Round of that number. */
export type DetailsView = "duel" | number;

export type DetailsListEntry = {
  readonly view: DetailsView;
  readonly label: string;
  /** `null` for the Duel overview, which has no Outcome of its own to show as a pip. */
  readonly pip: RoundPipState | null;
  /** What a screen reader says of the entry before its values. */
  readonly spoken: string;
  /** The Participant's own value first. */
  readonly values: readonly [number, number];
  readonly unit: string;
};

/**
 * The details band, the Participant's own side first: both WPM curves with their axes, the table of
 * measures and the list of every finished Round with both Points. Under the end of a Round it shows
 * the Round just finished; with `hasOverview`, under the end of the Duel, it shows the Duel overview
 * first and the list lets the Participant pick a Round instead.
 */
export function useDuelRoundDetails(hasOverview: boolean) {
  const [chosen, setChosen] = useState<DetailsView>("duel");
  const seat = useDuelStore((state) => state.seat);
  const rounds = useDuelStore((state) => state.rounds);
  const summaries = useDuelRounds();
  const last = summaries.at(-1);
  if (seat === null || last === undefined) return null;
  const view = hasOverview ? chosen : last.number;
  const shown = view === "duel" ? null : (summaries[view - 1] ?? last);
  const [own, opponent] = (shown ?? last).sides;
  if (own === undefined || opponent === undefined) return null;
  const names = { self: own.name, opponent: opponent.name };
  const { pips } = roundPips(rounds, null, seat, names);
  const overviewRows = duelOverviewTable(summaries);
  const score = ownRoundScore(rounds, seat);
  const sideRounds = (index: number) =>
    summaries.flatMap(({ sides }) => {
      const side = sides[index];
      return side === undefined ? [] : [{ wpm: side.result.wpm, history: side.result.history.wpm }];
    });

  const entries: DetailsListEntry[] = roundList(summaries, pips).map(
    ({ number, state, label, points }) => ({
      view: number,
      label: `Round ${number}`,
      pip: state,
      spoken: label,
      values: points,
      unit: "Points",
    }),
  );
  if (hasOverview) {
    entries.push({
      view: "duel",
      label: "Duel",
      pip: null,
      spoken: "Duel overview",
      values: [score.own, score.opponent],
      unit: "Rounds won",
    });
  }

  const rows = shown === null ? overviewRows : roundTable(own, opponent);
  return {
    caption: shown === null ? "Duel" : `Round ${shown.number}`,
    chart:
      shown === null
        ? duelOverviewChart([
            { name: own.name, rounds: sideRounds(0) },
            { name: opponent.name, rounds: sideRounds(1) },
          ])
        : detailsChart(shown.number, [
            { name: own.name, wpm: own.result.wpm, history: own.result.history.wpm },
            { name: opponent.name, wpm: opponent.result.wpm, history: opponent.result.history.wpm },
          ]),
    names,
    rows,
    // Switching between the overview and a Round must not change the band's height.
    reservedRows: hasOverview ? overviewRows.length : rows.length,
    entries,
    view,
    choose: hasOverview ? setChosen : null,
  };
}
