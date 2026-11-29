import { create } from "zustand";
import { createJSONStorage, persist, type StateStorage } from "zustand/middleware";
import {
  DEFAULT_PAIRING_ALERT_PREFERENCE,
  type PairingAlertPreference,
  readPairingAlertPreference,
} from "../preference/pairingAlertPreference.ts";

type PairingAlertState = PairingAlertPreference & {
  readonly setSound: (sound: boolean) => void;
  readonly setNotification: (notification: boolean) => void;
};

/** The Player's Pairing alert preference, saved on the device in the given storage. */
export function createPairingAlertStore(getStorage: () => StateStorage) {
  return create<PairingAlertState>()(
    persist(
      (set) => ({
        ...DEFAULT_PAIRING_ALERT_PREFERENCE,
        setSound: (sound) => set({ sound }),
        setNotification: (notification) => set({ notification }),
      }),
      {
        name: "pairing-alert",
        storage: createJSONStorage(getStorage),
        partialize: ({ sound, notification }): PairingAlertPreference => ({ sound, notification }),
        merge: (saved, current) => ({ ...current, ...readPairingAlertPreference(saved) }),
      },
    ),
  );
}

export const usePairingAlertStore = createPairingAlertStore(() => localStorage);
