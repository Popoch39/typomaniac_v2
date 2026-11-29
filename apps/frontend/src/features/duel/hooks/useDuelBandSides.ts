import { opponentSeat, type Participant } from "@repo/duel-engine";
import type { Ornament } from "@repo/ranked-engine";
import type { AvatarPlayer } from "../../../shared/hooks/useAvatar.ts";
import { bandPoints } from "../points/bandPoints.ts";
import { formatMultiplier } from "../points/formatMultiplier.ts";
import { lead } from "../points/lead.ts";
import { rankLine } from "../rank/rankLine.ts";
import { useDuelStore } from "../store/useDuelStore.ts";
import { useDuelLivePoints } from "./useDuelLivePoints.ts";
import { useDuelParticipants } from "./useDuelParticipants.ts";
import { useDuelTitle } from "./useDuelTitle.ts";

export type BandSide = {
  /** `false` until the Participant has arrived: their slots are kept, empty. */
  readonly isKnown: boolean;
  readonly name: string;
  readonly player: AvatarPlayer;
  readonly ornament: Ornament;
  readonly rankLine: string | null;
  readonly isAway: boolean;
  readonly points: number;
  /** The Multiplier the Streak has reached, shown only while a Round is played. */
  readonly multiplier: string | null;
  /** The Lead, only on the side of the one who holds it. */
  readonly lead: number | null;
  /**
   * The Nickname whose card opens on a press: the Opponent's once the Duel is decided, so that no
   * press steals the keyboard mid-Round; `null` for the Participant's own side and for a Guest.
   */
  readonly cardNickname: string | null;
};

const asSide = (
  participant: Participant | undefined,
  rest: Pick<BandSide, "rankLine" | "points" | "multiplier" | "lead" | "cardNickname">,
): BandSide => ({
  isKnown: participant !== undefined,
  name: participant?.name ?? "",
  player: { nickname: participant?.name ?? null, avatarUrl: participant?.avatarUrl ?? null },
  ornament: participant?.ornament ?? null,
  isAway: participant?.connected === false,
  ...rest,
});

/**
 * Both sides of the Broadcast band, the Participant's own first: who they are, their Rank line, their
 * Points, their Multiplier during a Round and, for the one who leads, the Lead.
 */
export function useDuelBandSides() {
  const phase = useDuelStore((state) => state.phase);
  const seat = useDuelStore((state) => state.seat);
  const ranks = useDuelStore((state) => state.ranks);
  const rounds = useDuelStore((state) => state.rounds);
  const live = useDuelLivePoints();
  const { self, opponent } = useDuelParticipants();
  const isDecided = useDuelTitle() !== null;
  if (seat === null) {
    const unknown = asSide(undefined, {
      rankLine: null,
      points: 0,
      multiplier: null,
      lead: null,
      cardNickname: null,
    });
    return { self: unknown, opponent: unknown };
  }
  const isLive = phase === "running";
  const [ownPoints, opponentPoints] = bandPoints({
    isLive,
    live: { own: live.self.points, opponent: live.opponent.points },
    lastRound: rounds.at(-1),
    seat,
  });
  const held = lead(ownPoints, opponentPoints);
  return {
    self: asSide(self, {
      rankLine: rankLine(ranks, seat, self?.connected ?? true),
      points: ownPoints,
      multiplier: isLive ? formatMultiplier(live.self.multiplier) : null,
      lead: held?.holder === "self" ? held.points : null,
      cardNickname: null,
    }),
    opponent: asSide(opponent, {
      rankLine: rankLine(ranks, opponentSeat(seat), opponent?.connected ?? true),
      points: opponentPoints,
      multiplier: isLive ? formatMultiplier(live.opponent.multiplier) : null,
      lead: held?.holder === "opponent" ? held.points : null,
      cardNickname: isDecided && opponent !== undefined && !opponent.guest ? opponent.name : null,
    }),
  };
}
