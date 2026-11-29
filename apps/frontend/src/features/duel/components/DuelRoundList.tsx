import type { RoundListEntry } from "../round/roundList.ts";
import { DuelCaption } from "./DuelCaption.tsx";
import { DuelRoundPip } from "./DuelRoundPip.tsx";

interface DuelRoundListProps {
  rounds: readonly RoundListEntry[];
}

// Each Round spans the list's grid as a subgrid, so the dashes of every score line up.
export function DuelRoundList({ rounds }: DuelRoundListProps) {
  return (
    <section className="flex min-w-0 flex-col self-start">
      <DuelCaption className="pb-3">Rounds</DuelCaption>
      <ol className="m-0 grid list-none grid-cols-[auto_auto_auto_auto_auto] gap-x-3.5 p-0">
        {rounds.map(({ number, state, label, points: [own, opponent] }) => (
          <li
            key={number}
            className="col-span-5 grid grid-cols-subgrid items-center border-t-2 border-key-face py-2"
          >
            <span className="text-sm whitespace-nowrap text-ink-subtle">Round {number}</span>
            <DuelRoundPip state={state} />
            <span className="sr-only">{label}, </span>
            <span className="text-right font-mono text-[15px] font-bold text-action tabular-nums">
              {own}
            </span>
            <span className="font-mono text-[15px] font-bold text-ink-subtle">–</span>
            <span className="font-mono text-[15px] font-bold text-opponent tabular-nums">
              {opponent}
              <span className="sr-only"> Points</span>
            </span>
          </li>
        ))}
      </ol>
    </section>
  );
}
