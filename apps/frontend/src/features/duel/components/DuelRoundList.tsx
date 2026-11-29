import { Keycap } from "../../../shared/components/Keycap.tsx";
import { cn } from "../../../shared/lib/utils.ts";
import type { DetailsListEntry, DetailsView } from "../hooks/useDuelRoundDetails.ts";
import { DuelCaption } from "./DuelCaption.tsx";
import { DuelRoundListCells } from "./DuelRoundListCells.tsx";

interface DuelRoundListProps {
  entries: readonly DetailsListEntry[];
  view: DetailsView;
  /** `null` while the entries are only listed, under the end of a Round. */
  onChoose: ((view: DetailsView) => void) | null;
}

// Each entry spans the list's grid as a subgrid, so the dashes of every score line up.
const ENTRY = "col-span-5 grid grid-cols-subgrid items-center";

export function DuelRoundList({ entries, view, onChoose }: DuelRoundListProps) {
  return (
    <section className="flex min-w-0 flex-col self-start">
      <DuelCaption className="pb-3">Rounds</DuelCaption>
      <ol
        className={cn(
          "m-0 grid list-none grid-cols-[auto_auto_auto_auto_auto] gap-x-3.5 p-0",
          onChoose !== null && "gap-y-2",
        )}
      >
        {entries.map((entry) =>
          onChoose === null ? (
            <li key={entry.view} className={`${ENTRY} border-t-2 border-key-face py-2`}>
              <DuelRoundListCells entry={entry} />
            </li>
          ) : (
            // The key shown stays sunk, as if held down; the entry leaves room below for its edge.
            <li key={entry.view} className={`${ENTRY} pb-1`}>
              <Keycap
                size="sm"
                aria-pressed={entry.view === view}
                onClick={() => onChoose(entry.view)}
                className={cn(
                  `${ENTRY} justify-items-stretch gap-x-3.5 px-3 font-sans`,
                  entry.view === view && "keycap-pressed",
                )}
              >
                <DuelRoundListCells entry={entry} />
              </Keycap>
            </li>
          ),
        )}
      </ol>
    </section>
  );
}
