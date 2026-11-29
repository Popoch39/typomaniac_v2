import { useOpponentCaretStore } from "../store/useOpponentCaretStore.ts";

/** The Opponent whose caret is drawn over the text, `null` outside a Duel or before they have arrived. */
export function useCaretOpponent() {
  return useOpponentCaretStore(({ caret }) => caret?.opponent ?? null);
}
