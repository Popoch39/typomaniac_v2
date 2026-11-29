import { PlayerAvatar } from "./PlayerAvatar.tsx";
import { useCaretOpponent } from "../hooks/useCaretOpponent.ts";
import { caretClassName } from "../lib/caretClassName.ts";

/**
 * One caret for the Opponent over the whole word list, moved like the Participant's own so it glides between
 * letters instead of jumping. Placed at its line's top: the caret inside sits in that line box as its anchor
 * sits in the word, so the two line up whatever the font's metrics.
 */
export function OpponentCaret() {
  const opponent = useCaretOpponent();
  if (opponent === null) return null;

  return (
    <span
      data-opponent-caret
      aria-hidden="true"
      className="pointer-events-none absolute top-0 left-0 transition-none duration-100 ease-out will-change-transform motion-safe:data-animated:transition-[translate]"
    >
      <span className={`${caretClassName} bg-opponent`}>
        {/* Pinned to the line's top rather than hung above the caret: an Avatar reaching above the line is cut
            off by the word list on the first line. Centred on the caret. */}
        <PlayerAvatar
          player={{ nickname: opponent.name, avatarUrl: opponent.avatarUrl }}
          className="absolute top-0 left-0 -ml-[7px] size-4 rounded-full text-[8px] [--keycap-border:1px] [--keycap-depth:1px]"
        />
      </span>
    </span>
  );
}
