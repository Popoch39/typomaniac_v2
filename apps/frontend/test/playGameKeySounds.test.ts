import { afterEach, beforeEach, expect, test } from "bun:test";
import type { GameEvent } from "@repo/typing-engine";
import type { StateStorage } from "zustand/middleware";
import type { KeySoundOutput } from "../src/features/key-sound/sound/keySoundOutput.ts";
import { playGameKeySounds } from "../src/features/key-sound/sound/playGameKeySounds.ts";
import { createKeySoundStore } from "../src/features/key-sound/store/useKeySoundStore.ts";
import { useGameStore } from "../src/features/game/store/useGameStore.ts";

function memoryStorage(): StateStorage {
  const items = new Map<string, string>();
  return {
    getItem: (name) => items.get(name) ?? null,
    setItem: (name, value) => void items.set(name, value),
    removeItem: (name) => void items.delete(name),
  };
}

type Played = Parameters<KeySoundOutput["play"]>;

let played: Played[] = [];
let keySoundStore = createKeySoundStore(() => memoryStorage());
let stopPlaying = () => {};

const recordingOutput: KeySoundOutput = { play: (...sound) => void played.push(sound) };
const at = () => performance.timeOrigin + performance.now();
const apply = (event: GameEvent) => useGameStore.getState().applyEvent(event);
const kinds = () => played.map(([kind]) => kind);

beforeEach(() => {
  played = [];
  keySoundStore = createKeySoundStore(() => memoryStorage());
  stopPlaying = playGameKeySounds(recordingOutput, keySoundStore);
});

// A started Game ticks on a timer: a new ready Game stops it so no test leaves one running.
afterEach(() => {
  stopPlaying();
  useGameStore.getState().setConfig({ mode: "words", wordCount: 10 });
});

test("a correct letter plays the press sound of the chosen Key sound at its volume", () => {
  useGameStore.getState().loadGame({ mode: "words", wordCount: 2 }, ["cat", "dog"]);

  apply({ type: "insert", at: at(), text: "c" });

  expect(played).toEqual([["press", "brown", 50]]);
});

test("a wrong letter plays the error sound in place of the press sound", () => {
  useGameStore.getState().loadGame({ mode: "words", wordCount: 2 }, ["cat", "dog"]);

  apply({ type: "insert", at: at(), text: "x" });

  expect(kinds()).toEqual(["error"]);
});

test("a key plays nothing as it goes down and the release sound as it comes back up", () => {
  useGameStore.getState().loadGame({ mode: "words", wordCount: 2 }, ["cat", "dog"]);

  apply({ type: "keyDown", at: at(), code: "KeyC" });
  expect(kinds()).toEqual([]);
  apply({ type: "insert", at: at(), text: "c" });
  apply({ type: "keyUp", at: at(), code: "KeyC" });

  expect(kinds()).toEqual(["press", "release"]);
});

test("a Backspace plays the press sound", () => {
  useGameStore.getState().loadGame({ mode: "words", wordCount: 2 }, ["cat", "dog"]);
  apply({ type: "insert", at: at(), text: "x" });

  apply({ type: "delete", at: at(), unit: "char" });

  expect(kinds()).toEqual(["error", "press"]);
});

test("a space that validates a word with Missed letters plays the press sound", () => {
  useGameStore.getState().loadGame({ mode: "words", wordCount: 2 }, ["cat", "dog"]);
  apply({ type: "insert", at: at(), text: "c" });

  apply({ type: "insert", at: at(), text: " " });

  expect(kinds()).toEqual(["press", "press"]);
  expect(useGameStore.getState().game.activeWordIndex).toBe(1);
});

test("the key that finishes the Game sounds, and keys after the Result play nothing", () => {
  useGameStore.getState().loadGame({ mode: "words", wordCount: 1 }, ["a"]);
  apply({ type: "keyDown", at: at(), code: "KeyA" });

  apply({ type: "insert", at: at(), text: "a" });
  expect(useGameStore.getState().game.status).toBe("finished");
  apply({ type: "keyUp", at: at(), code: "KeyA" });
  apply({ type: "keyDown", at: at(), code: "KeyB" });
  apply({ type: "insert", at: at(), text: "b" });
  apply({ type: "delete", at: at(), unit: "char" });

  expect(kinds()).toEqual(["press"]);
});

test("a frozen Game plays nothing", () => {
  useGameStore.getState().loadGame({ mode: "words", wordCount: 2 }, ["cat", "dog"]);
  useGameStore.getState().freeze();

  apply({ type: "keyDown", at: at(), code: "KeyC" });
  apply({ type: "insert", at: at(), text: "c" });
  apply({ type: "keyUp", at: at(), code: "KeyC" });

  expect(kinds()).toEqual([]);
});

test("loading a Game with a journal, as when resuming a Duel, plays nothing", () => {
  const start = at();

  useGameStore.getState().loadGame(
    { mode: "time", seconds: 30 },
    ["cat ", "dog "],
    [
      { type: "start", at: start },
      { type: "keyDown", at: start + 10, code: "KeyC" },
      { type: "insert", at: start + 20, text: "c" },
      { type: "insert", at: start + 30, text: "x" },
      { type: "keyUp", at: start + 40, code: "KeyC" },
    ],
  );

  expect(useGameStore.getState().game.keystrokes).toHaveLength(2);
  expect(kinds()).toEqual([]);
});

test("the sounds use the Key sound and volume chosen at the time of each key", () => {
  useGameStore.getState().loadGame({ mode: "words", wordCount: 2 }, ["cat", "dog"]);
  keySoundStore.getState().chooseKeySound("thock");
  keySoundStore.getState().setVolume(80);

  apply({ type: "insert", at: at(), text: "c" });
  keySoundStore.getState().chooseKeySound("blue");
  keySoundStore.getState().setVolume(10);
  apply({ type: "insert", at: at(), text: "x" });

  expect(played).toEqual([
    ["press", "thock", 80],
    ["error", "blue", 10],
  ]);
});

test("the Key sound none plays nothing", () => {
  useGameStore.getState().loadGame({ mode: "words", wordCount: 2 }, ["cat", "dog"]);
  keySoundStore.getState().chooseKeySound("none");

  apply({ type: "keyDown", at: at(), code: "KeyX" });
  apply({ type: "insert", at: at(), text: "x" });
  apply({ type: "delete", at: at(), unit: "char" });
  apply({ type: "keyUp", at: at(), code: "KeyX" });

  expect(played).toEqual([]);
});
