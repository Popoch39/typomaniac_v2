import { expect, test } from "bun:test";
import type { StateStorage } from "zustand/middleware";
import { createPairingAlertStore } from "../src/features/pairing-alert/store/usePairingAlertStore.ts";

function memoryStorage(): StateStorage {
  const items = new Map<string, string>();
  return {
    getItem: (name) => items.get(name) ?? null,
    setItem: (name, value) => void items.set(name, value),
    removeItem: (name) => void items.delete(name),
  };
}

test("a device with nothing saved sounds and notifies a Pairing", () => {
  const store = createPairingAlertStore(() => memoryStorage());

  expect(store.getState().sound).toBe(true);
  expect(store.getState().notification).toBe(true);
});

test("the sound and the notification are turned off and on one apart from the other", () => {
  const store = createPairingAlertStore(() => memoryStorage());

  store.getState().setSound(false);
  expect(store.getState().sound).toBe(false);
  expect(store.getState().notification).toBe(true);

  store.getState().setNotification(false);
  store.getState().setSound(true);
  expect(store.getState().sound).toBe(true);
  expect(store.getState().notification).toBe(false);
});

test("the choices are read back after a reload", () => {
  const storage = memoryStorage();
  const before = createPairingAlertStore(() => storage);
  before.getState().setSound(false);
  before.getState().setNotification(false);

  const reloaded = createPairingAlertStore(() => storage);

  expect(reloaded.getState().sound).toBe(false);
  expect(reloaded.getState().notification).toBe(false);
});

test.each([
  ["values of the wrong type", '{"state":{"sound":"off","notification":0},"version":0}'],
  ["no state", '{"version":0}'],
  ["text that is not JSON", "{not json"],
])("a saved preference with %s falls back to sounding and notifying", (_, saved) => {
  const storage = memoryStorage();
  storage.setItem("pairing-alert", saved);

  const store = createPairingAlertStore(() => storage);

  expect(store.getState().sound).toBe(true);
  expect(store.getState().notification).toBe(true);
});

test("a Not now to the notification offer is remembered with its instant, after a reload too", () => {
  const storage = memoryStorage();
  const before = createPairingAlertStore(() => storage);
  expect(before.getState().notificationOfferDeclinedAt).toBeNull();

  before.getState().declineNotificationOffer(1_000);

  expect(createPairingAlertStore(() => storage).getState().notificationOfferDeclinedAt).toBe(1_000);
});

test("an unreadable Not now instant is read back as never declined", () => {
  const storage = memoryStorage();
  storage.setItem("pairing-alert", '{"state":{"notificationOfferDeclinedAt":"soon"},"version":0}');

  const store = createPairingAlertStore(() => storage);

  expect(store.getState().notificationOfferDeclinedAt).toBeNull();
});
