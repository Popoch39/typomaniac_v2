import { useDuelRoundPips } from "../hooks/useDuelRoundPips.ts";
import { DuelRoundPip } from "./DuelRoundPip.tsx";

export function DuelRoundPips() {
  const roundPips = useDuelRoundPips();

  return (
    <div className="flex items-center gap-2">
      {/* A fixed width, so the pips stay put when "Round 2" becomes "Duel over". */}
      <span className="mr-1 min-h-lh w-24 text-right type-table-head text-ink-subtle">
        {roundPips.caption}
      </span>
      {/* Three 14px pips and their gaps, kept before the pips are known. */}
      <ol aria-label="Rounds" className="m-0 flex h-3.5 w-[58px] list-none gap-2 p-0">
        {roundPips.pips.map(({ number, state, label }) => (
          <li key={number} className="flex">
            <DuelRoundPip state={state} />
            <span className="sr-only">{label}</span>
          </li>
        ))}
      </ol>
    </div>
  );
}
