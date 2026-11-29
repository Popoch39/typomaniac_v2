import { afterEach, beforeEach, expect, test } from "bun:test";
import type { StateStorage } from "zustand/middleware";
import { create } from "zustand";
import {
  type PairingAlertOutput,
  followPairings,
} from "../src/features/pairing-alert/alert/followPairings.ts";
import { createPairingAlertStore } from "../src/features/pairing-alert/store/usePairingAlertStore.ts";
import { IDLE_QUEUE, type QueuePhase } from "../src/features/queue/phase/queuePhase.ts";

function memoryStorage(): StateStorage {
  const items = new Map<string, string>();
  return {
    getItem: (name) => items.get(name) ?? null,
    setItem: (name, value) => void items.set(name, value),
    removeItem: (name) => void items.delete(name),
  };
}

const bob = { nickname: "bob", avatarUrl: null, rank: null, ornament: null };
const queued: QueuePhase = {
  kind: "queued",
  entry: { queuedAt: 1_000, serverAt: 4_000, receivedAt: 4_000 },
  requeued: false,
};
const proposed = (pairingId: string): Extract<QueuePhase, { kind: "proposed" }> => ({
  kind: "proposed",
  pairingId,
  players: { self: { ...bob, nickname: "ada" }, opponent: bob },
  window: { acceptWithinMs: 10_000, receivedAt: 5_000 },
  acceptSeconds: 10,
  accepted: false,
});

let calls: string[] = [];
const recordingOutput: PairingAlertOutput = {
  prepare: () => void calls.push("prepare"),
  offerNotifications: () => void calls.push("offer"),
  withdrawNotificationOffer: () => void calls.push("withdraw offer"),
  chime: () => void calls.push("chime"),
  notify: (opponent) => void calls.push(`notify ${opponent.nickname}`),
  dismiss: () => void calls.push("dismiss"),
  showTitle: (title) => void calls.push(`title ${title ?? "none"}`),
};

let seen = true;
const seenListeners = new Set<() => void>();
const page = {
  isSeen: () => seen,
  subscribe: (listener: () => void) => {
    seenListeners.add(listener);
    return () => void seenListeners.delete(listener);
  },
};
const setSeen = (next: boolean) => {
  seen = next;
  for (const listener of seenListeners) listener();
};

let queue = create<{ phase: QueuePhase; now: number }>()(() => ({ phase: IDLE_QUEUE, now: 0 }));
let preference = createPairingAlertStore(() => memoryStorage());
let stop = () => {};
const go = (phase: QueuePhase, now = 5_000) => queue.setState({ phase, now });

beforeEach(() => {
  calls = [];
  seen = true;
  seenListeners.clear();
  queue = create<{ phase: QueuePhase; now: number }>()(() => ({ phase: queued, now: 4_000 }));
  preference = createPairingAlertStore(() => memoryStorage());
  stop = followPairings(queue, preference, recordingOutput, page);
});

afterEach(() => stop());

test("a new Pairing chimes in a tab in sight, with no notification", () => {
  go(proposed("pairing-1"));

  expect(calls).toEqual(["withdraw offer", "chime"]);
});

test("the same Pairing proposed again after a reconnect does not chime twice", () => {
  go(proposed("pairing-1"));
  go({ kind: "reconnecting", held: proposed("pairing-1") });
  go({ ...proposed("pairing-1"), window: { acceptWithinMs: 6_000, receivedAt: 9_000 } }, 9_000);

  expect(calls).toEqual(["withdraw offer", "chime"]);
});

test("a second Pairing after the Opponent declined the first chimes again", () => {
  go(proposed("pairing-1"));
  go({ ...queued, requeued: true });
  go(proposed("pairing-2"));

  expect(calls).toEqual(["withdraw offer", "chime", "dismiss", "withdraw offer", "chime"]);
});

test("a new Pairing in a hidden tab chimes, notifies with the Opponent and titles the tab", () => {
  setSeen(false);
  go(proposed("pairing-1"), 8_200);

  expect(calls).toEqual(["withdraw offer", "chime", "notify bob", "title ⚔ Pairing! 7s"]);
});

test("the tab's title counts down while hidden and is given back once seen", () => {
  setSeen(false);
  go(proposed("pairing-1"), 5_000);
  go(proposed("pairing-1"), 5_100);
  go(proposed("pairing-1"), 6_100);
  setSeen(true);

  expect(calls).toEqual([
    "withdraw offer",
    "chime",
    "notify bob",
    "title ⚔ Pairing! 10s",
    "title ⚔ Pairing! 9s",
    "title none",
  ]);
});

test("a Pairing that ends in a hidden tab closes its notification and gives the title back", () => {
  setSeen(false);
  go(proposed("pairing-1"), 5_000);
  calls = [];
  go({ kind: "removed", reason: "notAccepted" }, 15_000);

  expect(calls).toEqual(["dismiss", "title none"]);
});

test("the sound and the notification each stay quiet once turned off", () => {
  preference.getState().setSound(false);
  preference.getState().setNotification(false);
  setSeen(false);
  go(proposed("pairing-1"), 5_000);

  expect(calls).toEqual(["withdraw offer", "title ⚔ Pairing! 10s"]);
});

test("entering the Queue readies the sound and offers notifications, unless they are off", () => {
  go(IDLE_QUEUE);
  go({ kind: "connecting" });
  expect(calls).toEqual(["prepare", "offer"]);

  calls = [];
  preference.getState().setNotification(false);
  go(IDLE_QUEUE);
  go({ kind: "connecting" });
  expect(calls).toEqual(["prepare"]);
});
