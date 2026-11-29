import { acceptSecondsLeft } from "../../queue/clock/acceptSecondsLeft.ts";
import { type QueuePhase, shownQueuePhase } from "../../queue/phase/queuePhase.ts";

/**
 * The tab's title while a Pairing waits for the Player to accept it, `null` when it has nothing to
 * say: it reaches a Player who refused notifications or turned the sound off.
 */
export function pairingAlertTitle(phase: QueuePhase, now: number) {
  const shown = shownQueuePhase(phase);
  if (shown.kind !== "proposed" || shown.accepted) return null;
  return `⚔ Pairing! ${acceptSecondsLeft(shown.window, now)}s`;
}
