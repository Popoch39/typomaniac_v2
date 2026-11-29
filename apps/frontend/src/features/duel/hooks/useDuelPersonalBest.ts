import { personalBestLines } from "../personal-best/personalBestLines.ts";
import { useDuelStore } from "../store/useDuelStore.ts";
import { useTierPromotionStore } from "../store/useTierPromotionStore.ts";

/**
 * The lines of the Participant's Personal best card, none until the server ends the Duel or when
 * nothing was beaten. The card waits for the Tier promotion scene to close, so that the two never
 * celebrate at once.
 */
export function useDuelPersonalBest() {
  const personalBests = useDuelStore((state) =>
    state.lifecycle.kind === "finished" ? state.lifecycle.end.personalBests : null,
  );
  const isPromotionShown = useTierPromotionStore((state) => state.promotion !== null);
  const lines = personalBests === null ? [] : personalBestLines(personalBests);
  return { lines, isShown: lines.length > 0 && !isPromotionShown };
}
