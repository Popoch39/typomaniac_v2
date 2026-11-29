import { expect, test } from "bun:test";
import { pairingAlertTitle } from "../src/features/pairing-alert/alert/pairingAlertTitle.ts";
import type { QueuePhase } from "../src/features/queue/phase/queuePhase.ts";

const proposed: QueuePhase = {
  kind: "proposed",
  pairingId: "pairing-1",
  players: {
    self: { nickname: "ada", avatarUrl: null, rank: null, ornament: null },
    opponent: { nickname: "bob", avatarUrl: null, rank: null, ornament: null },
  },
  window: { acceptWithinMs: 10_000, receivedAt: 5_000 },
  acceptSeconds: 10,
  accepted: false,
};

test("a Pairing waiting to be accepted names itself with the seconds left", () => {
  expect(pairingAlertTitle(proposed, 5_000)).toBe("⚔ Pairing! 10s");
  expect(pairingAlertTitle(proposed, 8_200)).toBe("⚔ Pairing! 7s");
  expect(pairingAlertTitle(proposed, 16_000)).toBe("⚔ Pairing! 0s");
});

test("a Pairing held while the socket reopens keeps its title", () => {
  expect(pairingAlertTitle({ kind: "reconnecting", held: proposed }, 8_200)).toBe("⚔ Pairing! 7s");
});

test("no title once the Player accepted, nor without a Pairing", () => {
  for (const phase of [
    { ...proposed, accepted: true },
    { kind: "idle" },
    { kind: "connecting" },
    { kind: "paired", duelId: "duel-1" },
    { kind: "removed", reason: "notAccepted" },
  ] as const)
    expect(pairingAlertTitle(phase, 8_200)).toBeNull();
});
