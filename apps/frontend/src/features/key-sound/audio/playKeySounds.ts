import { playGameKeySounds } from "../sound/playGameKeySounds.ts";
import { useKeySoundStore } from "../store/useKeySoundStore.ts";
import { loadKeySound, webAudioKeySoundOutput } from "./webAudioKeySoundOutput.ts";

/**
 * Plays the player's Key sound for every key of their own Game, for the whole visit; the Key sound
 * is loaded as the app loads and again whenever the player chooses another.
 */
export function playKeySounds() {
  void loadKeySound(useKeySoundStore.getState().keySound);
  useKeySoundStore.subscribe(({ keySound }, previous) => {
    if (keySound !== previous.keySound) void loadKeySound(keySound);
  });
  playGameKeySounds(webAudioKeySoundOutput, useKeySoundStore);
}
