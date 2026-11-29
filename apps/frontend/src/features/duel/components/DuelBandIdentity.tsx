import { cn } from "../../../shared/lib/utils.ts";
import { OrnamentedAvatar } from "../../ornament/components/OrnamentedAvatar.tsx";
import type { BandSide } from "../hooks/useDuelBandSides.ts";

interface DuelBandIdentityProps {
  side: BandSide;
  isOwn: boolean;
}

// Spans only, since the Opponent's sits inside the button that opens their card.
// Under xl the Avatar is zoomed to half, since `zoom` shrinks its box and not just its drawing; under lg
// it is left out, so the figures keep their room and the name truncates first.
export function DuelBandIdentity({ side, isOwn }: DuelBandIdentityProps) {
  return (
    <span className={cn("flex min-w-0 items-center gap-3 xl:gap-5", !isOwn && "flex-row-reverse")}>
      <OrnamentedAvatar
        player={side.player}
        ornament={side.ornament}
        size="md"
        isOwn={isOwn}
        className={cn(
          "max-lg:hidden max-xl:[zoom:0.5]",
          !side.isKnown && "invisible",
          side.isAway && "opacity-50 grayscale",
        )}
      />
      <span className={cn("flex min-w-0 flex-col gap-1.5", !isOwn && "items-end")}>
        <span
          title={side.name}
          className={cn(
            "min-h-lh max-w-full truncate text-[22px] leading-none font-extrabold underline-offset-4 group-hover/card:underline group-focus-visible/card:underline",
            isOwn ? "text-action" : "text-opponent",
          )}
        >
          {side.name}
        </span>
        <span
          aria-live="polite"
          className="min-h-lh font-mono text-[13px] font-bold text-ink-subtle tabular-nums"
        >
          {side.rankLine}
        </span>
      </span>
    </span>
  );
}
