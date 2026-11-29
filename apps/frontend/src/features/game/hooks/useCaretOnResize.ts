import { snapOpponentCaret } from "../../../shared/lib/followOpponentCaret.ts";
import { snapCaret } from "../caret/followCaret.ts";

/** Ref callback for the word list: a resize re-wraps the words, which moves the carets' anchors without a keystroke. */
export function useCaretOnResize() {
  return (wordList: HTMLElement | null) => {
    if (wordList === null) return;
    const observer = new ResizeObserver(() => {
      snapCaret(wordList.querySelector<HTMLElement>("[data-caret-anchor]"));
      snapOpponentCaret(wordList.querySelector<HTMLElement>("[data-opponent-caret-anchor]"));
    });
    observer.observe(wordList);
    return () => observer.disconnect();
  };
}
