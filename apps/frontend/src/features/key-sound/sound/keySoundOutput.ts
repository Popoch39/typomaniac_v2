import type { AudibleKeySound } from "../preference/keySoundPreference.ts";

/** What a Key sound plays: its press, its release, or its error sound in place of the press. */
export type KeySoundKind = "press" | "error" | "release";

/** Where Key sounds are heard: Web Audio in the app, a recording in the tests. */
export type KeySoundOutput = {
  /** Plays at once, at a volume from 0 to 100; a Key sound not loaded yet stays silent. */
  readonly play: (kind: KeySoundKind, keySound: AudibleKeySound, volume: number) => void;
};
