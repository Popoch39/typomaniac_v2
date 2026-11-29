import { create } from "zustand";
import { createJSONStorage, persist, type StateStorage } from "zustand/middleware";
import {
  DEFAULT_KEY_SOUND_PREFERENCE,
  type KeySound,
  type KeySoundPreference,
  readKeySoundPreference,
  withinVolumeRange,
} from "../preference/keySoundPreference.ts";

type KeySoundState = KeySoundPreference & {
  readonly chooseKeySound: (keySound: KeySound) => void;
  readonly setVolume: (volume: number) => void;
};

/** The player's Key sound preference, saved on the device in the given storage. */
export function createKeySoundStore(getStorage: () => StateStorage) {
  return create<KeySoundState>()(
    persist(
      (set) => ({
        ...DEFAULT_KEY_SOUND_PREFERENCE,
        chooseKeySound: (keySound) => set({ keySound }),
        setVolume: (volume) => set({ volume: withinVolumeRange(volume) }),
      }),
      {
        name: "key-sound",
        storage: createJSONStorage(getStorage),
        partialize: ({ keySound, volume }): KeySoundPreference => ({ keySound, volume }),
        merge: (saved, current) => ({ ...current, ...readKeySoundPreference(saved) }),
      },
    ),
  );
}

export const useKeySoundStore = createKeySoundStore(() => localStorage);
