import { followOpponentCaret } from "../../../shared/lib/followOpponentCaret.ts";
import { moveCaret } from "../../../shared/lib/moveCaret.ts";

function placeCaret(anchor: HTMLElement | null, glides: boolean) {
  const word = anchor?.parentElement;
  const wordList = word?.parentElement;
  const caret = wordList?.parentElement?.querySelector<HTMLElement>("[data-caret]");
  if (!anchor || !word || !wordList || !caret) return;
  // Keeps the line above in view, so that a word Backspace can return to stays visible.
  wordList.scrollTop = Math.max(0, word.offsetTop - word.offsetHeight);
  const viewport = wordList.getBoundingClientRect();
  const target = anchor.getBoundingClientRect();
  moveCaret(caret, `${target.left - viewport.left}px ${target.top - viewport.top}px`, glides);
  // Extra letters can wrap a word onto the next line and move the words after it, the Opponent's anchor with them.
  followOpponentCaret(wordList.querySelector<HTMLElement>("[data-opponent-caret-anchor]"));
}

/**
 * Ref callback of the caret's anchor: scrolls the word list to the anchor's line, then glides the caret onto it.
 * Both in one place because the caret is placed in the word list's viewport, so it must be measured after the scroll.
 */
export function followCaret(anchor: HTMLElement | null) {
  placeCaret(anchor, true);
}

/** The same without the glide, for when the text moved under the caret rather than the caret through the text. */
export function snapCaret(anchor: HTMLElement | null) {
  placeCaret(anchor, false);
}
