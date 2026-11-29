import type { PairingSide } from "@repo/matchmaking-engine";
import { rankName } from "../../ranked/standing/rankName.ts";

/** What this browser lets the site do with notifications, `unsupported` when it has none. */
export type NotificationAccess = NotificationPermission | "unsupported";

const isSupported = () => typeof Notification !== "undefined";

export const readNotificationAccess = (): NotificationAccess =>
  isSupported() ? Notification.permission : "unsupported";

/**
 * Calls `listener` whenever the Player changes the site's notification permission, from the
 * browser's own settings too; returns what stops it.
 */
export function subscribeNotificationAccess(listener: () => void) {
  let status: PermissionStatus | null = null;
  let stopped = false;
  void navigator.permissions
    ?.query({ name: "notifications" })
    .then((found) => {
      if (stopped) return;
      status = found;
      status.addEventListener("change", listener);
    })
    .catch(() => {
      // A browser that cannot watch the permission still reports it at each read.
    });
  return () => {
    stopped = true;
    status?.removeEventListener("change", listener);
  };
}

/**
 * Asks for the permission only while the Player has never answered: once refused, the browser
 * would not ask again anyway. Settles with the access the Player ends up with.
 */
export async function askNotificationAccess(): Promise<NotificationAccess> {
  if (!isSupported() || Notification.permission !== "default") return readNotificationAccess();
  return Notification.requestPermission();
}

let shown: Notification | null = null;

export function showPairingNotification(opponent: PairingSide) {
  if (readNotificationAccess() !== "granted") return;
  const rank = opponent.rank === null ? "Unranked" : rankName(opponent.rank);
  shown?.close();
  const notification = new Notification("Pairing found", {
    body: `${opponent.nickname} · ${rank}. Come back to accept.`,
    icon: "/favicon.svg",
    tag: "pairing",
  });
  // Accepting needs the Player at the keyboard: the click only brings them back to the prompt.
  notification.addEventListener("click", () => {
    window.focus();
    notification.close();
  });
  shown = notification;
}

export function closePairingNotification() {
  shown?.close();
  shown = null;
}
