import { cn } from "../../../shared/lib/utils.ts";
import type { BandSide } from "../hooks/useDuelBandSides.ts";
import { DuelBandIdentity } from "./DuelBandIdentity.tsx";
import { DuelOpponentCard } from "./DuelOpponentCard.tsx";

interface DuelBandSideProps {
  side: BandSide;
  isOwn?: boolean;
}

// Every slot keeps its box whatever it holds: the Avatar its frame before the Participant arrives,
// the name and the Rank line their line height, the Multiplier, the Points and the Lead fixed widths
// of monospaced figures, so the band never moves while the numbers change or a Streak resets. The
// Multiplier sits over the Lead in one column, so that the name keeps the width of the other.
export function DuelBandSide({ side, isOwn = false }: DuelBandSideProps) {
  const identity = <DuelBandIdentity side={side} isOwn={isOwn} />;
  return (
    <div className={cn("flex min-w-0 items-center gap-3 xl:gap-5", !isOwn && "flex-row-reverse")}>
      {side.cardNickname === null ? (
        identity
      ) : (
        <DuelOpponentCard side={side} nickname={side.cardNickname}>
          {identity}
        </DuelOpponentCard>
      )}
      <span className="grow" />
      <div
        className={cn(
          "flex items-center gap-2.5 font-mono font-bold tabular-nums",
          !isOwn && "flex-row-reverse",
        )}
      >
        <span
          className={cn(
            "flex w-[6ch] flex-col gap-1 text-[15px] leading-none",
            isOwn ? "items-end" : "items-start",
          )}
        >
          <span className={cn("min-h-lh text-ink-muted", side.multiplier === null && "invisible")}>
            <span className="sr-only">Multiplier </span>
            {side.multiplier}
          </span>
          <span className={cn("min-h-lh", isOwn ? "text-action" : "text-opponent")}>
            {side.lead !== null && (
              <>
                <span aria-hidden="true">+{side.lead}</span>
                <span className="sr-only">Leads by {side.lead} Points</span>
              </>
            )}
          </span>
        </span>
        <span
          className={cn(
            "w-[4ch] text-[30px] leading-none text-ink xl:text-[44px]",
            isOwn ? "text-right" : "text-left",
          )}
        >
          {side.points}
          <span className="sr-only"> Points</span>
        </span>
      </div>
    </div>
  );
}
