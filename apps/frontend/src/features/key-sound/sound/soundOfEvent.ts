import { type Game, type GameEvent, SEPARATOR } from "@repo/typing-engine";
import type { KeySoundKind } from "./keySoundOutput.ts";

// A separator is judged incorrect when it validates a word early, yet it is no wrong letter: the
// Missed letters it leaves behind are not a mistake the player hears.
function addsWrongLetter(before: Game, after: Game) {
  return after.keystrokes
    .slice(before.keystrokes.length)
    .some(({ correct, char }) => !correct && char !== SEPARATOR);
}

/** The sound an Event makes, from the Game before it and the Game after, or `null` for none. */
export function soundOfEvent(before: Game, event: GameEvent, after: Game): KeySoundKind | null {
  // Keys pressed once the Result is in do not count, so they make no sound either.
  if (before.status === "finished") return null;
  if (event.type === "insert") return addsWrongLetter(before, after) ? "error" : "press";
  if (event.type === "delete") return "press";
  if (event.type === "keyUp") return "release";
  return null;
}
