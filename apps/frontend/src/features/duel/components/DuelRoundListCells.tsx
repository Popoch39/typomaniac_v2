import type { DetailsListEntry } from "../hooks/useDuelRoundDetails.ts";
import { DuelRoundPip } from "./DuelRoundPip.tsx";

interface DuelRoundListCellsProps {
  entry: DetailsListEntry;
}

/** The five cells of an entry of the Rounds list, laid on its subgrid. */
export function DuelRoundListCells({ entry }: DuelRoundListCellsProps) {
  const [own, opponent] = entry.values;
  return (
    <>
      <span className="text-left text-sm whitespace-nowrap text-ink-subtle">{entry.label}</span>
      {/* The Duel overview has no pip, but keeps its cell so the values line up with the Rounds'. */}
      {entry.pip === null ? <span aria-hidden /> : <DuelRoundPip state={entry.pip} />}
      <span className="sr-only">{entry.spoken}, </span>
      <span className="text-right font-mono text-[15px] font-bold text-action tabular-nums">
        {own}
      </span>
      <span className="font-mono text-[15px] font-bold text-ink-subtle">–</span>
      <span className="text-left font-mono text-[15px] font-bold text-opponent tabular-nums">
        {opponent}
        <span className="sr-only"> {entry.unit}</span>
      </span>
    </>
  );
}
