import { useDuelPersonalBest } from "../hooks/useDuelPersonalBest.ts";

export function DuelPersonalBestCard() {
  const { lines, isShown } = useDuelPersonalBest();
  if (!isShown) return null;

  return (
    // Out of the flow, beside the central block: it keeps no room while absent and moves nothing as
    // it comes. Phones show their full-screen message instead.
    <section
      aria-label="Personal bests"
      className="absolute top-1/2 left-[calc(50%+14.5rem)] flex w-max -translate-y-1/2 flex-col gap-3 rounded-2xl border-3 border-key-outline bg-surface-card p-5 text-left max-md:hidden"
    >
      <h2 className="m-0 type-eyebrow text-ink-subtle">Personal best</h2>
      <ul className="m-0 flex list-none flex-col gap-2 p-0">
        {lines.map(({ measure, previous, current }) => (
          <li key={measure} className="flex items-baseline justify-between gap-6">
            <span className="type-label text-ink-muted">{measure}</span>
            <span className="type-mono-body text-ink-subtle">
              {previous}
              <span aria-hidden="true"> → </span>
              <span className="text-action">{current}</span>
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}
