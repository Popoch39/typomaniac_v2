import { expect, test } from "bun:test";
import type { StateStorage } from "zustand/middleware";
import { createKeySoundStore } from "../src/features/key-sound/store/useKeySoundStore.ts";

function memoryStorage(): StateStorage {
  const items = new Map<string, string>();
  return {
    getItem: (name) => items.get(name) ?? null,
    setItem: (name, value) => void items.set(name, value),
    removeItem: (name) => void items.delete(name),
  };
}

test("a device with nothing saved plays Brown at 50", () => {
  const store = createKeySoundStore(() => memoryStorage());

  expect(store.getState().keySound).toBe("brown");
  expect(store.getState().volume).toBe(50);
});

test("the player chooses a Key sound, none included, and sets the volume within 0 to 100", () => {
  const store = createKeySoundStore(() => memoryStorage());

  store.getState().chooseKeySound("thock");
  store.getState().setVolume(80);
  expect(store.getState().keySound).toBe("thock");
  expect(store.getState().volume).toBe(80);

  store.getState().chooseKeySound("none");
  store.getState().setVolume(140);
  expect(store.getState().keySound).toBe("none");
  expect(store.getState().volume).toBe(100);

  store.getState().setVolume(-5);
  expect(store.getState().volume).toBe(0);
});

test("the Key sound and volume chosen are read back after a reload", () => {
  const storage = memoryStorage();
  const before = createKeySoundStore(() => storage);
  before.getState().chooseKeySound("red");
  before.getState().setVolume(25);

  const reloaded = createKeySoundStore(() => storage);

  expect(reloaded.getState().keySound).toBe("red");
  expect(reloaded.getState().volume).toBe(25);
});

test.each(["blue", "brown", "red", "thock", "none"] as const)(
  "the Key sound %s, once chosen, is read back after a reload",
  (keySound) => {
    const storage = memoryStorage();
    createKeySoundStore(() => storage)
      .getState()
      .chooseKeySound(keySound);

    const reloaded = createKeySoundStore(() => storage);

    expect(reloaded.getState().keySound).toBe(keySound);
  },
);

test.each([
  [
    "an unknown Key sound and a volume out of range",
    '{"state":{"keySound":"green","volume":400},"version":0}',
  ],
  ["values of the wrong type", '{"state":{"keySound":3,"volume":"loud"},"version":0}'],
  ["no state", '{"version":0}'],
  ["text that is not JSON", "{not json"],
])("a saved preference with %s falls back to Brown at 50", (_, saved) => {
  const storage = memoryStorage();
  storage.setItem("key-sound", saved);

  const store = createKeySoundStore(() => storage);

  expect(store.getState().keySound).toBe("brown");
  expect(store.getState().volume).toBe(50);
});
