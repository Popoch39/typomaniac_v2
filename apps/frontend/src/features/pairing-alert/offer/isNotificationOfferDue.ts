/** What this browser lets the site do with notifications, `unsupported` when it has none. */
export type NotificationAccess = NotificationPermission | "unsupported";

// Long enough not to nag, short enough to reach a Player who took up ranked play since.
const OFFER_AGAIN_AFTER_MS = 7 * 24 * 60 * 60 * 1000;

/**
 * Whether to offer the Player notifications before the browser asks: only while the browser can
 * still ask, since its refusal is final, and not again within a week of a "Not now".
 */
export function isNotificationOfferDue(
  access: NotificationAccess,
  declinedAt: number | null,
  now: number,
) {
  if (access !== "default") return false;
  return declinedAt === null || now - declinedAt >= OFFER_AGAIN_AFTER_MS;
}
