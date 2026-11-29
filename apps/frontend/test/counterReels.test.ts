import { expect, test } from "bun:test";
import { counterReels } from "../src/features/duel/personal-best/counterReels.ts";

test("each digit rolls forward from the previous value's digit to the new one's", () => {
  expect(counterReels("640", "702")).toEqual([
    ["6", "7"],
    ["4", "5", "6", "7", "8", "9", "0"],
    ["0", "1", "2"],
  ]);
});

test("a digit the new value adds rolls up from an empty place", () => {
  expect(counterReels("98", "105")).toEqual([
    ["", "1"],
    ["9", "0"],
    ["8", "9", "0", "1", "2", "3", "4", "5"],
  ]);
});

test("a place that does not change, a digit or the percent sign, stays still", () => {
  expect(counterReels("97%", "98%")).toEqual([["9"], ["7", "8"], ["%"]]);
  expect(counterReels("99%", "100%")).toEqual([["", "1"], ["9", "0"], ["9", "0"], ["%"]]);
});

test("a value beaten by less than the display shows stays still", () => {
  expect(counterReels("98", "98")).toEqual([["9"], ["8"]]);
});
