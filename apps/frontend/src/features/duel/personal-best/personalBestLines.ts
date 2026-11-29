import {
  type BeatenPersonalBests,
  PERSONAL_BEST_MEASURES,
  type PersonalBestMeasure,
} from "@repo/duel-engine";
import { percent, whole } from "../round/roundTable.ts";

export type PersonalBestLine = {
  readonly measure: "WPM" | "Points" | "Accuracy";
  readonly previous: string;
  readonly current: string;
};

// Each shown as the Duel overview shows it.
const MEASURES: Record<
  PersonalBestMeasure,
  { readonly measure: PersonalBestLine["measure"]; readonly format: (value: number) => string }
> = {
  wpm: { measure: "WPM", format: String },
  points: { measure: "Points", format: String },
  accuracy: { measure: "Accuracy", format: percent },
};

/** The lines of the Personal best card: one per measure beaten, none when nothing was beaten. */
export function personalBestLines(beaten: BeatenPersonalBests): readonly PersonalBestLine[] {
  return PERSONAL_BEST_MEASURES.flatMap((key) => {
    const personalBest = beaten[key];
    if (personalBest === undefined) return [];
    const { measure, format } = MEASURES[key];
    const { previous, current } = personalBest;
    return [{ measure, previous: format(whole(previous)), current: format(whole(current)) }];
  });
}
