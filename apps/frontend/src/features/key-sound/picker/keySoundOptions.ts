import type { KeySound } from "../preference/keySoundPreference.ts";

export type KeySoundOption = {
  readonly value: KeySound;
  readonly label: string;
};

/** The Key sounds the Settings picker offers, in order. */
export const KEY_SOUND_OPTIONS: readonly KeySoundOption[] = [
  { value: "blue", label: "Blue" },
  { value: "brown", label: "Brown" },
  { value: "red", label: "Red" },
  { value: "thock", label: "Thock" },
  { value: "none", label: "None" },
];
