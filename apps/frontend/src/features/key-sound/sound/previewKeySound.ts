import type { KeySoundPreference } from "../preference/keySoundPreference.ts";
import type { KeySoundOutput } from "./keySoundOutput.ts";

// About as long as a key stays down in a quick tap, so the preview sounds like one keystroke.
const PREVIEW_RELEASE_DELAY_MS = 110;

/** Plays a Key sound as one keystroke, its press then its release; `none` previews nothing. */
export function previewKeySound(
  output: KeySoundOutput,
  { keySound, volume }: KeySoundPreference,
  schedule: (play: () => void, delayMs: number) => void,
) {
  if (keySound === "none") return;
  output.play("press", keySound, volume);
  schedule(() => output.play("release", keySound, volume), PREVIEW_RELEASE_DELAY_MS);
}
