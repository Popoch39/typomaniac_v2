import { Link } from "@tanstack/react-router";
import { Keycap } from "../../../shared/components/Keycap.tsx";
import { OrnamentedAvatar } from "../../ornament/components/OrnamentedAvatar.tsx";
import type { BandSide } from "../hooks/useDuelBandSides.ts";
import { DuelAddFriend } from "./DuelAddFriend.tsx";

interface DuelOpponentCardContentProps {
  side: BandSide;
  nickname: string;
}

export function DuelOpponentCardContent({ side, nickname }: DuelOpponentCardContentProps) {
  return (
    <>
      <div className="flex items-center gap-4">
        <OrnamentedAvatar player={side.player} ornament={side.ornament} size="sm" />
        <div className="flex min-w-0 flex-col gap-1.5">
          <p className="m-0 text-[22px] leading-tight font-extrabold wrap-anywhere text-opponent">
            {nickname}
          </p>
          <p className="m-0 min-h-lh font-mono text-[13px] font-bold text-ink-subtle tabular-nums">
            {side.rankLine}
          </p>
        </div>
      </div>
      {/* Room under the keys for their edge. */}
      <div className="flex items-center gap-3 pb-1">
        <Keycap asChild variant="neutral" size="sm">
          <Link to="/players/$nickname" params={{ nickname }}>
            View profile
          </Link>
        </Keycap>
        <DuelAddFriend />
      </div>
    </>
  );
}
