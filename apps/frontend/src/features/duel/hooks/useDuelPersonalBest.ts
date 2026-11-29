import type { CustomPropertyStyle } from "../../../shared/lib/customPropertyStyle.ts";
import { counterReels } from "../personal-best/counterReels.ts";
import { type PersonalBestLine, personalBestLines } from "../personal-best/personalBestLines.ts";
import { useDuelStore } from "../store/useDuelStore.ts";
import { useTierPromotionStore } from "../store/useTierPromotionStore.ts";

// The counters start rolling as the card settles, one line after the other.
const FIRST_REEL_DELAY = 0.3;
const REEL_STAGGER = 0.12;

/** One place of a counter: the glyphs it rolls through, and when and how far it rolls. */
export type CounterReel = {
  readonly glyphs: readonly string[];
  readonly style: CustomPropertyStyle;
};

export type PersonalBestCardLine = PersonalBestLine & { readonly reels: readonly CounterReel[] };

/**
 * The lines of the Participant's Personal best card, none until the server ends the Duel or when
 * nothing was beaten, each with the reels its new value rolls up on. The card waits for the Tier
 * promotion scene to close, so that the two never celebrate at once.
 */
export function useDuelPersonalBest(): {
  lines: readonly PersonalBestCardLine[];
  isShown: boolean;
} {
  const personalBests = useDuelStore((state) =>
    state.lifecycle.kind === "finished" ? state.lifecycle.end.personalBests : null,
  );
  const isEndHeld = useTierPromotionStore((state) => state.isEndHeld);
  const lines = personalBests === null ? [] : personalBestLines(personalBests);
  return {
    lines: lines.map((line, index) => ({
      ...line,
      reels: counterReels(line.previous, line.current).map((glyphs) => {
        const style: CustomPropertyStyle = {
          "--reel-stop": String(glyphs.length - 1),
          "--reel-delay": `${FIRST_REEL_DELAY + index * REEL_STAGGER}s`,
        };
        return { glyphs, style };
      }),
    })),
    isShown: lines.length > 0 && !isEndHeld,
  };
}
