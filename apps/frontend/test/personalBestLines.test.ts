import { expect, test } from "bun:test";
import { personalBestLines } from "../src/features/duel/personal-best/personalBestLines.ts";

test("nothing beaten gives no line", () => {
  expect(personalBestLines({})).toEqual([]);
});

test("one line per measure beaten, in the order WPM, Points, Accuracy, whatever order they come in", () => {
  expect(
    personalBestLines({
      accuracy: { previous: 96, current: 99 },
      points: { previous: 640, current: 702 },
      wpm: { previous: 98, current: 104 },
    }).map(({ measure }) => measure),
  ).toEqual(["WPM", "Points", "Accuracy"]);
  expect(
    personalBestLines({ accuracy: { previous: 96, current: 99 } }).map(({ measure }) => measure),
  ).toEqual(["Accuracy"]);
});

test("each line shows the previous and the new Personal best as the Duel overview shows them", () => {
  expect(
    personalBestLines({
      wpm: { previous: 98.4, current: 104.6 },
      points: { previous: 640, current: 702 },
      accuracy: { previous: 96.5, current: 98.25 },
    }),
  ).toEqual([
    { measure: "WPM", previous: "98", current: "105" },
    { measure: "Points", previous: "640", current: "702" },
    { measure: "Accuracy", previous: "97%", current: "98%" },
  ]);
});
