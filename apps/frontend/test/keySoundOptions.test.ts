import { expect, test } from "bun:test";
import { KEY_SOUND_OPTIONS } from "../src/features/key-sound/picker/keySoundOptions.ts";

test("the picker offers Blue, Brown, Red, Thock and None, in that order", () => {
  expect(KEY_SOUND_OPTIONS.map(({ value, label }) => [value, label])).toEqual([
    ["blue", "Blue"],
    ["brown", "Brown"],
    ["red", "Red"],
    ["thock", "Thock"],
    ["none", "None"],
  ]);
});
