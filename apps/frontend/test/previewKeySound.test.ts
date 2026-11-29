import { beforeEach, expect, test } from "bun:test";
import type { KeySoundOutput } from "../src/features/key-sound/sound/keySoundOutput.ts";
import { previewKeySound } from "../src/features/key-sound/sound/previewKeySound.ts";

type Played = Parameters<KeySoundOutput["play"]>;

let played: Played[] = [];
let waiting: (() => void)[] = [];

const recordingOutput: KeySoundOutput = { play: (...sound) => void played.push(sound) };
const schedule = (play: () => void) => void waiting.push(play);
const waitForRelease = () => waiting.splice(0).forEach((play) => play());

beforeEach(() => {
  played = [];
  waiting = [];
});

test("a preview presses the chosen Key sound at its volume, then releases it a moment later", () => {
  previewKeySound(recordingOutput, { keySound: "brown", volume: 30 }, schedule);

  expect(played).toEqual([["press", "brown", 30]]);

  waitForRelease();

  expect(played).toEqual([
    ["press", "brown", 30],
    ["release", "brown", 30],
  ]);
});

test("none previews nothing", () => {
  previewKeySound(recordingOutput, { keySound: "none", volume: 80 }, schedule);
  waitForRelease();

  expect(played).toEqual([]);
});
