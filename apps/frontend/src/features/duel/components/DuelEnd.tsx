import { useDuelRounds } from "../hooks/useDuelRounds.ts";
import { useDuelTitle } from "../hooks/useDuelTitle.ts";
import { DuelCaption } from "./DuelCaption.tsx";
import { DuelEndActions } from "./DuelEndActions.tsx";
import { DuelPersonalBestCard } from "./DuelPersonalBestCard.tsx";
import { DuelRankedEnd } from "./DuelRankedEnd.tsx";
import { DuelRoundDetails } from "./DuelRoundDetails.tsx";
import { TierPromotionScene } from "./TierPromotionScene.tsx";

/**
 * The end of the Duel, shown as soon as its last Round ends: the Rounds already decide its Outcome,
 * and what the server adds when it ends the Duel fills places kept for it.
 */
export function DuelEnd() {
  const title = useDuelTitle();
  const ended = useDuelRounds().at(-1);
  if (title === null || ended === undefined) return null;

  return (
    <>
      {/* The central block fills what the details band leaves, so the band stays at the bottom. */}
      <section className="relative flex grow flex-col items-center justify-center gap-[22px] text-center">
        <DuelCaption>{ended.caption}</DuelCaption>
        <h1 className="m-0 type-headline slant text-ink">{title}</h1>
        <DuelRankedEnd />
        {/* The Personal best card is placed from the actions, which sit at the bottom of the block.
            Between md and lg, no side of the block is wide enough for it: a strip under the actions,
            as tall as its one row, is kept for it whether it comes or not. */}
        <div className="relative md:max-lg:pb-28">
          <DuelEndActions />
          <DuelPersonalBestCard />
        </div>
      </section>
      <DuelRoundDetails hasOverview />
      <TierPromotionScene />
    </>
  );
}
