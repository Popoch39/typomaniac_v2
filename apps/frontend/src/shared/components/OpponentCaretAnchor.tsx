import { useOpponentCaret } from "../hooks/useOpponentCaret.ts";
import { caretClassName } from "../lib/caretClassName.ts";
import { followOpponentCaret } from "../lib/followOpponentCaret.ts";

type OpponentCaretAnchorProps = {
  wordIndex: number;
  letterIndex: number;
};

/** Marks in the text where the Opponent's caret belongs; the caret itself glides there over the word list. */
export function OpponentCaretAnchor({ wordIndex, letterIndex }: OpponentCaretAnchorProps) {
  const opponent = useOpponentCaret(wordIndex, letterIndex);
  if (opponent === null) return null;

  return <span ref={followOpponentCaret} data-opponent-caret-anchor className={caretClassName} />;
}
