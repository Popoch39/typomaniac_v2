import { useSyncExternalStore } from "react";
import { playPairingChime } from "../browser/pairingChime.ts";
import {
  askNotificationAccess,
  readNotificationAccess,
  subscribeNotificationAccess,
} from "../browser/pairingNotification.ts";
import { usePairingAlertStore } from "../store/usePairingAlertStore.ts";

export function usePairingAlertSettings() {
  const sound = usePairingAlertStore((s) => s.sound);
  const notification = usePairingAlertStore((s) => s.notification);
  const setSound = usePairingAlertStore((s) => s.setSound);
  const setNotification = usePairingAlertStore((s) => s.setNotification);
  const access = useSyncExternalStore(subscribeNotificationAccess, readNotificationAccess);

  // The chime is heard as it is turned on, as a Key sound is previewed once chosen.
  const chooseSound = (next: boolean) => {
    setSound(next);
    if (next) playPairingChime();
  };

  // Turned on from Settings, the click is the gesture that lets the browser ask for the permission.
  const chooseNotification = (next: boolean) => {
    setNotification(next);
    if (next) void askNotificationAccess();
  };

  const isBlocked = access === "denied" || access === "unsupported";
  return {
    sound,
    // A blocked notification is shown off, whatever was chosen: it could not be shown anyway.
    notification: notification && !isBlocked,
    isNotificationBlocked: isBlocked,
    blockedReason:
      access === "unsupported"
        ? "This browser cannot show notifications."
        : "Notifications are blocked for this site: allow them in your browser's site settings.",
    chooseSound,
    chooseNotification,
  };
}
