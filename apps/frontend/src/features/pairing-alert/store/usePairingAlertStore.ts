import { create } from "zustand";
import { createJSONStorage, persist, type StateStorage } from "zustand/middleware";
import {
  DEFAULT_PAIRING_ALERT_PREFERENCE,
  type PairingAlertPreference,
  readPairingAlertPreference,
} from "../preference/pairingAlertPreference.ts";

type SavedPairingAlert = PairingAlertPreference & {
  /** When the Player last answered "Not now" to the notification offer, on this device. */
  readonly notificationOfferDeclinedAt: number | null;
};

type PairingAlertState = SavedPairingAlert & {
  readonly setSound: (sound: boolean) => void;
  readonly setNotification: (notification: boolean) => void;
  readonly declineNotificationOffer: (at: number) => void;
};

function readDeclinedAt(saved: unknown) {
  if (typeof saved !== "object" || saved === null || !("notificationOfferDeclinedAt" in saved))
    return null;
  const { notificationOfferDeclinedAt } = saved;
  return typeof notificationOfferDeclinedAt === "number" &&
    Number.isFinite(notificationOfferDeclinedAt)
    ? notificationOfferDeclinedAt
    : null;
}

/** The Player's Pairing alert preference, saved on the device in the given storage. */
export function createPairingAlertStore(getStorage: () => StateStorage) {
  return create<PairingAlertState>()(
    persist(
      (set) => ({
        ...DEFAULT_PAIRING_ALERT_PREFERENCE,
        notificationOfferDeclinedAt: null,
        setSound: (sound) => set({ sound }),
        setNotification: (notification) => set({ notification }),
        declineNotificationOffer: (at) => set({ notificationOfferDeclinedAt: at }),
      }),
      {
        name: "pairing-alert",
        storage: createJSONStorage(getStorage),
        partialize: ({ sound, notification, notificationOfferDeclinedAt }): SavedPairingAlert => ({
          sound,
          notification,
          notificationOfferDeclinedAt,
        }),
        merge: (saved, current) => ({
          ...current,
          ...readPairingAlertPreference(saved),
          notificationOfferDeclinedAt: readDeclinedAt(saved),
        }),
      },
    ),
  );
}

export const usePairingAlertStore = createPairingAlertStore(() => localStorage);
