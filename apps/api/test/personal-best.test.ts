import { afterAll, expect, test } from "bun:test";
import { eq } from "drizzle-orm";
import {
  DUEL_GAME_CONFIG,
  type FinishedRound,
  getRoundPoints,
  type Seat,
  type ServerMessage,
} from "@repo/duel-engine";
import { applyEvent, createGame, type GameEvent, getResult } from "@repo/typing-engine";
import { getLogger } from "@repo/logger";
import { createApp } from "../src/app.ts";
import { voidedDuel } from "../src/db/client.ts";
import { saveDuel } from "../src/modules/duel/service.ts";
import { revokeSanction, voidDuel } from "../src/modules/fair-play/service.ts";
import { createTestAuth } from "./helpers/auth.ts";
import { createTestDb } from "./helpers/db.ts";
import { createCustomDuel, type DuelSocket, nextOfType, quickDuels } from "./helpers/duel.ts";
import { type Account, createInstances, type Instance } from "./helpers/instance.ts";
import { openSocket } from "./helpers/socket.ts";

const testDb = await createTestDb();
const auth = createTestAuth(testDb.db);
const { createRedis, startInstance, signIn, cleanup } = createInstances(testDb.db, auth);
afterAll(async () => {
  await cleanup();
  await testDb.drop();
});

/** What a Participant types in a Game, from its Round's Target words: the Events between its start and its end. */
type Typing = (words: readonly string[]) => readonly GameEvent[];

// Inserted in one go, which a Custom Duel accepts.
const clean =
  (count: number): Typing =>
  (words) => [{ type: "insert", at: 1010, text: `${words.slice(0, count).join(" ")} ` }];

// The first letter of the Round, whatever its Target words: the same Result in every Duel.
const firstLetter: Typing = (words) => [{ type: "insert", at: 1010, text: words[0]?.[0] ?? "" }];

// The same words after `typos` wrong characters, each taken back at once: as fast, less accurate.
const withTypos =
  (count: number, typos: number): Typing =>
  (words) => [
    ...Array.from({ length: typos }, (_, typo): GameEvent[] => [
      { type: "insert", at: 1010 + typo * 20, text: "#" },
      { type: "delete", at: 1020 + typo * 20, unit: "char" },
    ]).flat(),
    ...clean(count)(words).map((event) => ({ ...event, at: 1010 + typos * 20 })),
  ];

/** Who sits in a Duel: a Player, or a Guest, who comes without a cookie. */
type Sitter = Account | "guest";

const duelSocketUrl = (instance: Instance, duelId: string) =>
  `${instance.origin.replace(/^http/, "ws")}/api/duels/${duelId}/socket`;

const sit = async (instance: Instance, duelId: string, sitter: Sitter) => {
  const socket = await openSocket(
    duelSocketUrl(instance, duelId),
    sitter === "guest" ? "" : sitter.cookie,
  );
  const state = await nextOfType(socket, "state");
  return { socket, seat: state.seat };
};

type DuelEnd = Extract<ServerMessage, { type: "end" }>;

/**
 * Plays a Custom Duel created by `creator`, one Round per pair of Typings, the creator's first,
 * which must decide the Duel with the last pair. Gives the end each Participant received, the
 * creator's first, and the seat each sat on.
 */
const playDuel = async (
  instance: Instance,
  [creator, opponent]: readonly [Account, Sitter],
  rounds: readonly (readonly [Typing, Typing])[],
) => {
  const duelId = await createCustomDuel(instance, creator);
  const seated = [await sit(instance, duelId, creator), await sit(instance, duelId, opponent)];
  const sockets = seated.map(({ socket }) => socket);
  for (const [index, typings] of rounds.entries()) {
    const round = index + 1;
    const countdowns = await Promise.all(sockets.map((socket) => nextOfType(socket, "countdown")));
    const startAt = Math.max(...countdowns.map((countdown) => countdown.startAt));
    await Bun.sleep(Math.max(0, startAt - Date.now()));
    for (const [position, socket] of sockets.entries()) {
      const typing = typings[position] ?? clean(0);
      socket.send({ type: "event", round, event: { type: "start", at: 10 } });
      for (const event of typing(countdowns[position]?.words ?? []))
        socket.send({ type: "event", round, event });
      socket.send({ type: "event", round, event: { type: "tick", at: 30_010 } });
    }
    await Promise.all(sockets.map((socket) => nextOfType(socket, "roundEnd")));
  }
  const ends = await Promise.all(sockets.map((socket) => nextOfType(socket, "end")));
  for (const socket of sockets) socket.close();
  return {
    duelId,
    ends: ends as [DuelEnd, DuelEnd],
    seats: seated.map(({ seat }) => seat) as [Seat, Seat],
  };
};

// The best a seat reached for each measure over the Games of a Duel, as its end tells them.
const bestOf = (rounds: readonly FinishedRound[], seat: Seat) => ({
  wpm: Math.max(...rounds.map((round) => round.results[seat].wpm)),
  points: Math.max(...rounds.map((round) => getRoundPoints(round, seat))),
  accuracy: Math.max(...rounds.map((round) => round.results[seat].accuracy)),
});

const startQuickInstance = async () => startInstance(await createRedis(), { duel: quickDuels });

test("a Player's first Duel beats no Personal best, on any measure", async () => {
  const instance = await startQuickInstance();
  const players = [await signIn(instance), await signIn(instance)] as const;

  const { ends } = await playDuel(instance, players, [
    [clean(3), clean(1)],
    [clean(3), clean(1)],
  ]);

  expect(ends[0].personalBests).toEqual({});
  expect(ends[1].personalBests).toEqual({});
});

test("a Player who beat their Personal best for WPM, Points and Accuracy is told each, from the best before the Duel to the best of the Duel", async () => {
  const instance = await startQuickInstance();
  const players = [await signIn(instance), await signIn(instance)] as const;
  const before = await playDuel(instance, players, [
    [withTypos(3, 2), clean(1)],
    [withTypos(3, 2), clean(1)],
  ]);

  const { ends, seats } = await playDuel(instance, players, [
    [clean(5), clean(1)],
    [clean(5), clean(1)],
  ]);

  const previous = bestOf(before.ends[0].rounds, before.seats[0]);
  const current = bestOf(ends[0].rounds, seats[0]);
  expect(current.accuracy).toBe(100);
  expect(ends[0].personalBests).toEqual({
    wpm: { previous: previous.wpm, current: current.wpm },
    points: { previous: previous.points, current: current.points },
    accuracy: { previous: previous.accuracy, current: current.accuracy },
  });
});

test("each measure beaten takes its new Personal best from the Game that reached it, even from different Rounds", async () => {
  const instance = await startQuickInstance();
  const players = [await signIn(instance), await signIn(instance)] as const;
  const before = await playDuel(instance, players, [
    [withTypos(3, 1), clean(1)],
    [withTypos(3, 1), clean(1)],
  ]);

  // Faster but sloppy in the first Round, slower but clean in the second.
  const { ends, seats } = await playDuel(instance, players, [
    [withTypos(7, 4), clean(1)],
    [clean(4), clean(1)],
  ]);

  const [fast, cleanest] = ends[0].rounds.map((round) => round.results[seats[0]]);
  expect(fast?.wpm).toBeGreaterThan(cleanest?.wpm ?? Infinity);
  expect(cleanest?.accuracy).toBeGreaterThan(fast?.accuracy ?? Infinity);
  const previous = bestOf(before.ends[0].rounds, before.seats[0]);
  expect(ends[0].personalBests).toMatchObject({
    wpm: { previous: previous.wpm, current: fast?.wpm },
    accuracy: { previous: previous.accuracy, current: cleanest?.accuracy },
  });
});

test("a measure beaten twice in a Duel is told once, from the Personal best before the Duel to the best of the Duel", async () => {
  const instance = await startQuickInstance();
  const players = [await signIn(instance), await signIn(instance)] as const;
  const before = await playDuel(instance, players, [
    [clean(2), clean(1)],
    [clean(2), clean(1)],
  ]);

  const { ends, seats } = await playDuel(instance, players, [
    [clean(3), clean(1)],
    [clean(5), clean(1)],
  ]);

  expect(ends[0].personalBests.wpm).toEqual({
    previous: bestOf(before.ends[0].rounds, before.seats[0]).wpm,
    current: bestOf(ends[0].rounds, seats[0]).wpm,
  });
});

test("a Duel that only equals a Personal best beats nothing", async () => {
  const instance = await startQuickInstance();
  const players = [await signIn(instance), await signIn(instance)] as const;
  const rounds = [
    [firstLetter, clean(0)],
    [firstLetter, clean(0)],
  ] as const;
  const before = await playDuel(instance, players, rounds);

  const { ends, seats } = await playDuel(instance, players, rounds);

  expect(bestOf(ends[0].rounds, seats[0])).toEqual(bestOf(before.ends[0].rounds, before.seats[0]));
  expect(ends[0].personalBests).toEqual({});
});

test("a Game above the Personal best on WPM or Accuracy by less than the Duel overview shows beats nothing", async () => {
  const instance = await startQuickInstance();
  // The first letter gives the same Game in every Duel: one played here tells what the next reaches.
  const reached = await playDuel(
    instance,
    [await signIn(instance), await signIn(instance)],
    [
      [firstLetter, clean(0)],
      [firstLetter, clean(0)],
    ],
  );
  const game = reached.ends[0].rounds[0]?.results[reached.seats[0]];
  if (!game) throw new Error("The first Duel has no Game");
  const players = [await signIn(instance), await signIn(instance)] as const;
  // Just under the Game the next Duel reaches, on WPM and Accuracy, but shown the same.
  const under = { ...game, wpm: game.wpm - 0.2, accuracy: game.accuracy - 0.2 };
  expect([Math.round(under.wpm), Math.round(under.accuracy)]).toEqual([
    Math.round(game.wpm),
    Math.round(game.accuracy),
  ]);
  await saveDuel(testDb.db, crypto.randomUUID(), {
    kind: "custom",
    playerIds: [players[0].id, players[1].id],
    outcomes: ["win", "loss"],
    rounds: [
      {
        number: 1,
        words: RANKED_WORDS,
        startAt: Date.now() - 30_000,
        endedAt: Date.now(),
        journals: [[], []],
        results: [under, rankedResult(0)],
        multipliers: [1, 1],
        outcomes: ["win", "loss"],
      },
    ],
  });

  const { ends } = await playDuel(instance, players, [
    [firstLetter, clean(0)],
    [firstLetter, clean(0)],
  ]);

  // Points are whole already: halving the WPM of so short a Game does change them.
  expect(ends[0].personalBests.wpm).toBeUndefined();
  expect(ends[0].personalBests.accuracy).toBeUndefined();
});

test("a Guest is told no Personal best, and the Player facing them is still told theirs", async () => {
  const instance = await startQuickInstance();
  const player = await signIn(instance);
  const before = await playDuel(
    instance,
    [player, await signIn(instance)],
    [
      [clean(2), clean(1)],
      [clean(2), clean(1)],
    ],
  );

  const { ends, seats } = await playDuel(
    instance,
    [player, "guest"],
    [
      [clean(4), clean(1)],
      [clean(4), clean(1)],
    ],
  );

  expect(ends[0].personalBests.wpm).toEqual({
    previous: bestOf(before.ends[0].rounds, before.seats[0]).wpm,
    current: bestOf(ends[0].rounds, seats[0]).wpm,
  });
  expect(ends[1].personalBests).toEqual({});
});

test("a Participant is told only their own beaten Personal bests, never their Opponent's", async () => {
  const instance = await startQuickInstance();
  const players = [await signIn(instance), await signIn(instance)] as const;
  const before = await playDuel(instance, players, [
    [firstLetter, clean(0)],
    [firstLetter, clean(0)],
  ]);

  // Only the Opponent types faster than before, and wins.
  const { ends, seats } = await playDuel(instance, players, [
    [firstLetter, clean(3)],
    [firstLetter, clean(3)],
  ]);

  expect(ends[0].personalBests).toEqual({});
  expect(ends[1].personalBests.wpm).toEqual({
    previous: bestOf(before.ends[1].rounds, before.seats[1]).wpm,
    current: bestOf(ends[1].rounds, seats[1]).wpm,
  });
});

// Everything a socket receives up to the end of the Duel, the end included.
const messagesUntilEnd = async (socket: DuelSocket) => {
  const messages: ServerMessage[] = [];
  for (;;) {
    const message = await socket.next();
    messages.push(message);
    if (message.type === "end") return messages;
  }
};

test("a Participant who comes back to an ended Duel is told the same Personal bests, also after a later Duel raised them", async () => {
  const instance = await startQuickInstance();
  const players = [await signIn(instance), await signIn(instance)] as const;
  await playDuel(instance, players, [
    [clean(2), clean(1)],
    [clean(2), clean(1)],
  ]);
  const { duelId, ends } = await playDuel(instance, players, [
    [clean(3), clean(2)],
    [clean(3), clean(2)],
  ]);
  expect(ends[0].personalBests.wpm).toBeDefined();
  expect(ends[1].personalBests.wpm).toBeDefined();
  await playDuel(instance, players, [
    [clean(5), clean(4)],
    [clean(5), clean(4)],
  ]);

  const told = [];
  for (const player of players) {
    const { socket } = await sit(instance, duelId, player);
    told.push((await messagesUntilEnd(socket)).at(-1));
    socket.close();
  }

  expect(told).toEqual(ends);
});

test("a finalisation retried after its save tells each Player the Personal bests the first would have", async () => {
  let failuresLeft = 0;
  // The real database, whose transaction is committed and then reported as failed once armed, as
  // when the connection is lost before the answer: the Duel is saved, and its finalisation fails.
  const flakyDb = new Proxy(testDb.db, {
    get: (target, key) => {
      const value: unknown = Reflect.get(target, key);
      if (key === "transaction" && failuresLeft > 0)
        return async (...run: Parameters<typeof target.transaction>) => {
          failuresLeft -= 1;
          await target.transaction(...run);
          throw new Error("The database stopped answering");
        };
      return typeof value === "function" ? value.bind(target) : value;
    },
  });
  const redis = await createRedis();
  const app = createApp(flakyDb, auth, redis, getLogger("api"), { duel: quickDuels }).listen(0);
  const origin = `http://localhost:${app.server?.port}`;
  const instance: Instance = { origin, redis, playerSocketUrl: "" };
  try {
    const players = [await signIn(instance), await signIn(instance)] as const;
    const before = await playDuel(instance, players, [
      [clean(2), clean(1)],
      [clean(2), clean(1)],
    ]);

    failuresLeft = 1;
    // The finalisation is tried again at the deadline of the last Round.
    const { ends, seats } = await playDuel(instance, players, [
      [clean(4), clean(1)],
      [clean(4), clean(1)],
    ]);

    expect(failuresLeft).toBe(0);
    expect(ends[0].personalBests.wpm).toEqual({
      previous: bestOf(before.ends[0].rounds, before.seats[0]).wpm,
      current: bestOf(ends[0].rounds, seats[0]).wpm,
    });
  } finally {
    await app.stop(true);
  }
}, 40_000);

// The Target words of a saved ranked Duel: as many as the Player at fault can fake in one Game.
const RANKED_WORDS = Array.from({ length: 60 }, () => "typomaniac");

// The Result of a Game of RANKED_WORDS where the first `count` words are inserted in one go.
const rankedResult = (count: number) => {
  const journal: GameEvent[] = [
    { type: "start", at: 0 },
    { type: "insert", at: 1000, text: `${RANKED_WORDS.slice(0, count).join(" ")} ` },
    { type: "tick", at: 30_000 },
  ];
  return getResult(journal.reduce(applyEvent, createGame(DUEL_GAME_CONFIG, RANKED_WORDS)));
};

/**
 * Saves a one-Round ranked Duel won by `atFault`, each seat typing the number of words given, the
 * Player at fault's first, then voids it for them. Gives the Results of both Games.
 */
const saveVoidedDuel = async (
  [atFault, opponent]: readonly [Account, Account],
  [atFaultWords, opponentWords]: readonly [number, number],
) => {
  const duelId = crypto.randomUUID();
  const results = [rankedResult(atFaultWords), rankedResult(opponentWords)] as const;
  await saveDuel(testDb.db, duelId, {
    kind: "ranked",
    playerIds: [atFault.id, opponent.id],
    outcomes: ["win", "loss"],
    rounds: [
      {
        number: 1,
        words: RANKED_WORDS,
        startAt: Date.now() - 30_000,
        endedAt: Date.now(),
        journals: [[], []],
        results,
        multipliers: [1, 1],
        outcomes: ["win", "loss"],
      },
    ],
  });
  const voided = await voidDuel(testDb.db, {
    duelId,
    playerId: atFault.id,
    cause: "review",
    at: new Date(),
  });
  if (voided !== "voided") throw new Error(`Duel ${duelId} was not voided: ${voided}`);
  return { duelId, results };
};

test("the Games of a Voided Duel no longer count for the Player at fault: their Personal best falls back to their best remaining Game", async () => {
  const instance = await startQuickInstance();
  const players = [await signIn(instance), await signIn(instance)] as const;
  const honest = await playDuel(instance, players, [
    [firstLetter, clean(0)],
    [firstLetter, clean(0)],
  ]);
  const { results } = await saveVoidedDuel(players, [60, 0]);

  const { ends, seats } = await playDuel(instance, players, [
    [clean(3), clean(0)],
    [clean(3), clean(0)],
  ]);

  const current = bestOf(ends[0].rounds, seats[0]).wpm;
  expect(current).toBeLessThan(results[0].wpm);
  expect(ends[0].personalBests.wpm).toEqual({
    previous: bestOf(honest.ends[0].rounds, honest.seats[0]).wpm,
    current,
  });
});

test("a Player at fault whose only Games are in Voided Duels has no Personal best: their next Duel beats nothing", async () => {
  const instance = await startQuickInstance();
  const players = [await signIn(instance), await signIn(instance)] as const;
  await saveVoidedDuel(players, [1, 0]);

  const { ends } = await playDuel(instance, players, [
    [clean(3), clean(0)],
    [clean(3), clean(0)],
  ]);

  expect(ends[0].personalBests).toEqual({});
});

test("the Opponent's Games in a Voided Duel still count for the Opponent", async () => {
  const instance = await startQuickInstance();
  const players = [await signIn(instance), await signIn(instance)] as const;
  const { results } = await saveVoidedDuel(players, [60, 1]);

  const { ends, seats } = await playDuel(instance, players, [
    [clean(0), clean(3)],
    [clean(0), clean(3)],
  ]);

  expect(ends[1].personalBests.wpm).toEqual({
    previous: results[1].wpm,
    current: bestOf(ends[1].rounds, seats[1]).wpm,
  });
});

test("when the Sanction that voided a Duel is revoked, its Games count again for the Player at fault", async () => {
  const instance = await startQuickInstance();
  const players = [await signIn(instance), await signIn(instance)] as const;
  const { duelId, results } = await saveVoidedDuel(players, [1, 0]);
  const [voided] = await testDb.db
    .select({ sanctionId: voidedDuel.sanctionId })
    .from(voidedDuel)
    .where(eq(voidedDuel.duelId, duelId));
  if (!voided) throw new Error(`Duel ${duelId} is not voided`);
  await revokeSanction(testDb.db, { sanctionId: voided.sanctionId, at: new Date() });

  const { ends, seats } = await playDuel(instance, players, [
    [clean(3), clean(0)],
    [clean(3), clean(0)],
  ]);

  expect(ends[0].personalBests.wpm).toEqual({
    previous: results[0].wpm,
    current: bestOf(ends[0].rounds, seats[0]).wpm,
  });
});
