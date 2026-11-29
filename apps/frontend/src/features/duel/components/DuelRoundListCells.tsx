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
      <span className="text-right type-mono-body text-action">{own}</span>
      <span className="type-mono-body text-ink-subtle">–</span>
      <span className="text-left type-mono-body text-opponent">
        {opponent}
        <span className="sr-only"> {entry.unit}</span>
      </span>
    </>
  );
}
