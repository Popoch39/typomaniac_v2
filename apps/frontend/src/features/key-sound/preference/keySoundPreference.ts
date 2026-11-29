export const KEY_SOUNDS = ["blue", "brown", "red", "thock", "none"] as const;

/** The switch a Key sound imitates, or `none` to play silently. */
export type KeySound = (typeof KEY_SOUNDS)[number];

/** A Key sound that makes a sound. */
export type AudibleKeySound = Exclude<KeySound, "none">;

export type KeySoundPreference = {
  readonly keySound: KeySound;
  /** From 0 to 100. */
  readonly volume: number;
};

const MIN_VOLUME = 0;
const MAX_VOLUME = 100;

export function withinVolumeRange(volume: number): number {
  return Math.min(MAX_VOLUME, Math.max(MIN_VOLUME, volume));
}

export const DEFAULT_KEY_SOUND_PREFERENCE: KeySoundPreference = { keySound: "brown", volume: 50 };

function isKeySound(value: unknown): value is KeySound {
  return KEY_SOUNDS.some((keySound) => keySound === value);
}

function isVolume(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value) && withinVolumeRange(value) === value;
}

/**
 * A preference saved on the device, read back value by value: one it cannot read, from an older
 * version or edited by hand, gives way to its default rather than reaching the audio output.
 */
export function readKeySoundPreference(saved: unknown): KeySoundPreference {
  if (typeof saved !== "object" || saved === null) return DEFAULT_KEY_SOUND_PREFERENCE;
  const keySound = "keySound" in saved ? saved.keySound : undefined;
  const volume = "volume" in saved ? saved.volume : undefined;
  return {
    keySound: isKeySound(keySound) ? keySound : DEFAULT_KEY_SOUND_PREFERENCE.keySound,
    volume: isVolume(volume) ? volume : DEFAULT_KEY_SOUND_PREFERENCE.volume,
  };
}
