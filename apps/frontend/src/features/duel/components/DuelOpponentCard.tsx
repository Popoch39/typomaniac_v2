import { Link } from "@tanstack/react-router";
import type { ReactNode } from "react";
import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from "../../../shared/components/ui/hover-card.tsx";
import type { BandSide } from "../hooks/useDuelBandSides.ts";
import { DuelOpponentCardContent } from "./DuelOpponentCardContent.tsx";

interface DuelOpponentCardProps {
  side: BandSide;
  nickname: string;
  /** What is hovered to open the card, and pressed to reach the profile: the Opponent's Avatar and name. */
  children: ReactNode;
}

export function DuelOpponentCard({ side, nickname, children }: DuelOpponentCardProps) {
  return (
    <HoverCard openDelay={150} closeDelay={150}>
      <HoverCardTrigger asChild>
        <Link
          to="/players/$nickname"
          params={{ nickname }}
          className="group/card flex min-w-0 rounded-xl text-inherit no-underline outline-none focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-action"
        >
          {children}
        </Link>
      </HoverCardTrigger>
      {/* Under the Avatar, which ends the trigger and is its tallest part, flush with its outer edge. */}
      <HoverCardContent
        side="bottom"
        align="end"
        sideOffset={8}
        className="flex w-max flex-col gap-5 rounded-2xl border-3 border-key-outline bg-surface-card p-5 text-ink shadow-none ring-0"
      >
        <DuelOpponentCardContent side={side} nickname={nickname} />
      </HoverCardContent>
    </HoverCard>
  );
}
