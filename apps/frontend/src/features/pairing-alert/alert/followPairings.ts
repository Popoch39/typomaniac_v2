import type { PairingSide } from "@repo/matchmaking-engine";
import { type QueuePhase, shownQueuePhase } from "../../queue/phase/queuePhase.ts";
import type { PairingAlertPreference } from "../preference/pairingAlertPreference.ts";
import { pairingAlertTitle } from "./pairingAlertTitle.ts";

/** Where a Pairing alert is heard and seen: Web Audio and the browser in the app, a recording in tests. */
export type PairingAlertOutput = {
  /** Readies the sound on the gesture that enters the Queue, so that a hidden tab can play it. */
  readonly prepare: () => void;
  /** Offers the Player notifications, before the browser asks for its permission. */
  readonly offerNotifications: () => void;
  /** Takes the offer down, so that it never covers a Pairing's prompt. */
  readonly withdrawNotificationOffer: () => void;
  readonly chime: () => void;
  readonly notify: (opponent: PairingSide) => void;
  /** Closes the notification of a Pairing that is over. */
  readonly dismiss: () => void;
  /** `null` gives the tab its own title back. */
  readonly showTitle: (title: string | null) => void;
};

/** What the alert reads of the Queue store. */
type QueueView = { readonly phase: QueuePhase; readonly now: number };

type QueueSource = {
  readonly getState: () => QueueView;
  readonly subscribe: (listener: (state: QueueView, previous: QueueView) => void) => () => void;
};

/** Whether the Player has the tab in sight, and what tells when that changes. */
type PageSight = {
  readonly isSeen: () => boolean;
  readonly subscribe: (listener: () => void) => () => void;
};

const pairingIdOf = (phase: QueuePhase) => {
  const shown = shownQueuePhase(phase);
  return shown.kind === "proposed" ? shown.pairingId : null;
};

/**
 * Raises the Pairing alert as each new Pairing is proposed to the Player, and lowers it once that
 * Pairing is over; returns what stops it. A Pairing proposed again after a reconnect is the same
 * one, so it is not raised twice.
 */
export function followPairings(
  queue: QueueSource,
  preference: { readonly getState: () => PairingAlertPreference },
  output: PairingAlertOutput,
  page: PageSight,
) {
  let shownTitle: string | null = null;

  // Only a change reaches the tab, so the title it had before any Pairing is not overwritten.
  const showTitle = () => {
    const { phase, now } = queue.getState();
    const title = page.isSeen() ? null : pairingAlertTitle(phase, now);
    if (title === shownTitle) return;
    shownTitle = title;
    output.showTitle(title);
  };

  const raise = (phase: QueuePhase) => {
    const shown = shownQueuePhase(phase);
    if (shown.kind !== "proposed") return;
    output.withdrawNotificationOffer();
    const { sound, notification } = preference.getState();
    if (sound) output.chime();
    if (notification && !page.isSeen()) output.notify(shown.players.opponent);
  };

  // Entering is the Player's own gesture: the moment the browser lets sound be readied, and the one
  // at which notifications make sense to offer.
  const enter = () => {
    output.prepare();
    if (preference.getState().notification) output.offerNotifications();
  };

  const stopQueue = queue.subscribe(({ phase }, previous) => {
    if (phase.kind === "connecting" && previous.phase.kind !== "connecting") enter();
    const pairingId = pairingIdOf(phase);
    const previousPairingId = pairingIdOf(previous.phase);
    if (pairingId !== previousPairingId) {
      if (previousPairingId !== null) output.dismiss();
      if (pairingId !== null) raise(phase);
    }
    showTitle();
  });
  const stopPage = page.subscribe(showTitle);

  return () => {
    stopQueue();
    stopPage();
  };
}
