import assert from "assert";
import { applyAction, canBotGoOut, cardById, chooseBotAction, createMeld, startMatch, type Game, type Meld } from "../src/index.js";

const ROBOTS = ["bot-1", "bot-2", "bot-3"];
const ROUNDS = 60;
const MAX_STEPS = 3_000;

function seeded(seed: number) {
  let state = seed;
  return () => {
    state = (state * 1_103_515_245 + 12_345) % 2_147_483_648;
    return state / 2_147_483_648;
  };
}

function meldOf(ids: string[], goingOut = false): Meld {
  const meld = createMeld(ids.map(cardById), { goingOut });
  assert.ok(meld);
  return meld;
}

type Setup = { hand: string[]; discard?: string; melds?: Meld[]; hasDrawn?: boolean };

function turnOfRobot({ hand, discard = "2-clubs-2", melds = [], hasDrawn = true }: Setup): Game {
  const game = startMatch(ROBOTS, { lifeJoker: false }, seeded(1));
  return {
    ...game,
    players: game.players.map((player) => (player.id === "bot-1" ? { ...player, hand: hand.map(cardById) } : player)),
    discard: [cardById(discard)],
    melds,
    currentTurn: "bot-1",
    hasDrawn,
  };
}

function playRound(seed: number, lifeJoker: boolean) {
  const random = seeded(seed);
  let game = startMatch(ROBOTS, { lifeJoker }, random);
  const seen = new Set<string>();
  for (let step = 0; step < MAX_STEPS && game.phase === "playing"; step++) {
    const outOfTurn = ROBOTS.find((id) => canBotGoOut(game, id));
    const playerId = outOfTurn ?? game.currentTurn;
    const action = outOfTurn ? ({ type: "goOut" } as const) : chooseBotAction(game, playerId);
    const result = applyAction(game, playerId, action, random);
    assert.ok(!("error" in result), `${action.type}: ${"error" in result ? result.error : ""}`);
    assert.ok(!result.events.some((event) => event.type === "bluffed"));
    const ended = result.events.find((event) => event.type === "roundEnded");
    seen.add(action.type);
    if (ended) {
      seen.add(ended.reason);
    }
    game = result.game;
  }
  return { game, seen };
}

describe("chooseBotAction", () => {
  it("takes the discard when it completes a meld, and draws when it does not help", () => {
    const hand = ["7-hearts-1", "7-clubs-1", "K-spades-1", "2-diamonds-1"];

    assert.deepStrictEqual(chooseBotAction(turnOfRobot({ hand, discard: "7-spades-1", hasDrawn: false }), "bot-1"), { type: "takeDiscard", cardIds: ["7-hearts-1", "7-clubs-1"] });
    assert.deepStrictEqual(chooseBotAction(turnOfRobot({ hand, discard: "J-hearts-1", hasDrawn: false }), "bot-1"), { type: "draw" });
  });

  it("lays down the combination that leaves the fewest points in the hand", () => {
    const hand = ["5-spades-1", "6-spades-1", "7-spades-1", "8-spades-1", "8-hearts-1", "8-diamonds-1", "K-clubs-1", "2-hearts-1"];
    let game = turnOfRobot({ hand });

    for (let step = 0; step < 2; step++) {
      const result = applyAction(game, "bot-1", chooseBotAction(game, "bot-1"));
      assert.ok(!("error" in result));
      game = result.game;
    }

    assert.deepStrictEqual(game.players[0].hand.map(({ id }) => id), ["K-clubs-1", "2-hearts-1"]);
  });

  it("lays off a card that fits the table", () => {
    const game = turnOfRobot({ hand: ["8-spades-1", "K-hearts-1", "2-diamonds-1", "4-clubs-1"], melds: [meldOf(["5-spades-1", "6-spades-1", "7-spades-1"])] });

    assert.deepStrictEqual(chooseBotAction(game, "bot-1"), { type: "layOff", cardIds: ["8-spades-1"], meldIndex: 0 });
  });

  it("swaps a joker of the table when it can use it at once", () => {
    const game = turnOfRobot({ hand: ["6-spades-1", "9-hearts-1", "J-hearts-1", "2-diamonds-1", "4-clubs-1"], melds: [meldOf(["5-spades-1", "JOKER-1-1", "7-spades-1"])] });
    const action = chooseBotAction(game, "bot-1");
    const result = applyAction(game, "bot-1", action);

    assert.deepStrictEqual(action, { type: "layOff", cardIds: ["6-spades-1"], meldIndex: 0, jokerTo: { meldIndex: undefined, cardIds: ["9-hearts-1", "J-hearts-1"] } });
    assert.ok(!("error" in result));
  });

  it("keeps pairs and neighbors and discards the loose card", () => {
    const game = turnOfRobot({ hand: ["9-hearts-1", "9-clubs-1", "4-spades-1", "5-spades-1", "K-diamonds-1"] });

    assert.deepStrictEqual(chooseBotAction(game, "bot-1"), { type: "discard", cardId: "K-diamonds-1" });
  });
});

describe("robots playing by themselves", () => {
  for (const lifeJoker of [false, true]) {
    it(`finish every round with legal moves ${lifeJoker ? "with" : "without"} the life joker`, function () {
      this.timeout(60_000);
      const seen = new Set<string>();
      for (let seed = 1; seed <= ROUNDS; seed++) {
        const round = playRound(seed, lifeJoker);
        assert.notStrictEqual(round.game.phase, "playing", `rodada ${seed} não terminou`);
        round.seen.forEach((kind) => seen.add(kind));
      }
      for (const kind of ["draw", "takeDiscard", "meld", "layOff", "discard", "goOut"]) {
        assert.ok(seen.has(kind), `nenhum robô fez ${kind}`);
      }
    });
  }
});
