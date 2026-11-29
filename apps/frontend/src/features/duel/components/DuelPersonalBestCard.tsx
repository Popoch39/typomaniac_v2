import { Panel } from "../../../shared/components/Panel.tsx";
import { useDuelPersonalBest } from "../hooks/useDuelPersonalBest.ts";
import { DuelPersonalBestLine } from "./DuelPersonalBestLine.tsx";

export function DuelPersonalBestCard() {
  const { lines, isShown } = useDuelPersonalBest();
  if (!isShown) return null;

  return (
    // Out of the flow, anchored on the actions: it keeps no room while absent and moves nothing as it
    // comes. From lg, a column beside the Standing block, whose right holds it; below, too narrow for
    // that, a row under the actions. Phones show their full-screen message instead.
    <div className="absolute top-[calc(100%+1.25rem)] left-1/2 w-max -translate-x-1/2 text-left max-md:hidden lg:top-auto lg:bottom-0 lg:left-[calc(50%+14.5rem)] lg:translate-x-0">
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-3xl border-3 border-action opacity-0 personal-best-ring motion-reduce:hidden"
      />
      <Panel
        title="Personal best"
        className="relative flex-row items-center gap-6 overflow-hidden p-4 personal-best-land [--keycap-depth:6px] [--keycap-edge:var(--action-edge)] lg:flex-col lg:items-stretch lg:gap-4 lg:p-5"
      >
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-0 w-1/3 bg-action/15 opacity-0 personal-best-sheen motion-reduce:hidden"
        />
        <ul className="m-0 flex list-none gap-6 p-0 lg:flex-col lg:gap-3">
          {lines.map((line) => (
            <DuelPersonalBestLine key={line.measure} line={line} />
          ))}
        </ul>
      </Panel>
    </div>
  );
}
