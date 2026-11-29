import { moveCaret } from "./moveCaret.ts";

function placeOpponentCaret(anchor: HTMLElement | null, glides: boolean) {
  const word = anchor?.parentElement;
  const wordList = word?.parentElement;
  const caret = wordList?.querySelector<HTMLElement>("[data-opponent-caret]");
  if (!anchor || !word || !wordList || !caret) return;
  // Placed in the word list's content rather than its viewport, so that it scrolls with the words and the list
  // clips it like a letter. Pinned to the word's top, which is the line's top, for the Avatar it carries.
  const viewport = wordList.getBoundingClientRect();
  const left = anchor.getBoundingClientRect().left - viewport.left + wordList.scrollLeft;
  const top = word.getBoundingClientRect().top - viewport.top + wordList.scrollTop;
  moveCaret(caret, `${left}px ${top}px`, glides);
}

/** Ref callback of the Opponent's caret anchor: glides their caret onto it. */
export function followOpponentCaret(anchor: HTMLElement | null) {
  placeOpponentCaret(anchor, true);
}

/** The same without the glide, for when the text moved under the caret rather than the caret through the text. */
export function snapOpponentCaret(anchor: HTMLElement | null) {
  placeOpponentCaret(anchor, false);
}
