import { useGameStore } from "../../game/store/useGameStore.ts";
import type { KeySoundPreference } from "../preference/keySoundPreference.ts";
import type { KeySoundOutput } from "./keySoundOutput.ts";
import { soundOfEvent } from "./soundOfEvent.ts";

/**
 * Plays the sound of each Event applied to the player's own Game, with the Key sound and volume
 * of the preference; returns what stops it. Only Events applied one by one sound: a Game loaded or
 * restarted resets its last Event without playing its journal back.
 */
export function playGameKeySounds(
  output: KeySoundOutput,
  preference: { readonly getState: () => KeySoundPreference },
) {
  return useGameStore.subscribe(({ lastEvent, game }, previous) => {
    if (lastEvent === null || lastEvent === previous.lastEvent) return;
    const kind = soundOfEvent(previous.game, lastEvent, game);
    const { keySound, volume } = preference.getState();
    if (kind === null || keySound === "none") return;
    output.play(kind, keySound, volume);
  });
}
