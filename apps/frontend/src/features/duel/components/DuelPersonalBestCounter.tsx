import type { CustomPropertyStyle } from "../../../shared/lib/customPropertyStyle.ts";

interface DuelPersonalBestCounterProps {
  reels: readonly { glyphs: readonly string[]; style: CustomPropertyStyle }[];
}

/** The new Personal best on a score counter, each place a reel rolling up from the previous value. */
export function DuelPersonalBestCounter({ reels }: DuelPersonalBestCounterProps) {
  return (
    <span className="flex rounded-xs bg-key-face px-1.5 py-1 type-metric text-action">
      {reels.map(({ glyphs, style }, place) => (
        // Each window shows one line of its reel; the reel keeps the width of its widest glyph from
        // the first frame, so the counter never resizes as it rolls.
        <span key={place} className="block h-lh overflow-hidden">
          <span className="flex flex-col personal-best-reel" style={style}>
            {glyphs.map((glyph, step) => (
              <span key={step} className="block h-lh">
                {glyph}
              </span>
            ))}
          </span>
        </span>
      ))}
    </span>
  );
}
