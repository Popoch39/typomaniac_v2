import type { BeatenPersonalBests } from "@repo/duel-engine";
import { percent, whole } from "../round/roundTable.ts";

export type PersonalBestLine = {
  readonly measure: "WPM" | "Points" | "Accuracy";
  readonly previous: string;
  readonly current: string;
};

// In the order the card lists them, each shown as the Duel overview shows it.
const MEASURES = [
  { key: "wpm", measure: "WPM", format: String },
  { key: "points", measure: "Points", format: String },
  { key: "accuracy", measure: "Accuracy", format: percent },
] as const;

/** The lines of the Personal best card: one per measure beaten, none when nothing was beaten. */
export function personalBestLines(beaten: BeatenPersonalBests): readonly PersonalBestLine[] {
  return MEASURES.flatMap(({ key, measure, format }) => {
    const personalBest = beaten[key];
    if (personalBest === undefined) return [];
    const { previous, current } = personalBest;
    return [{ measure, previous: format(whole(previous)), current: format(whole(current)) }];
  });
}
