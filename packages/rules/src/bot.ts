import { handPoints, isJoker, lifeJokerFor, RANKS, type Card, type Wild } from "./cards.ts";
import { applyAction, canGoOutWithDiscard, type Action, type Game } from "./game.ts";
import { addToMeld, canDiscard, createMeld, findGoOut, replaceJoker } from "./melds.ts";

const MAX_EXTRA_CARDS = 2;
const LINK_WEIGHT = 8;
const CLOSE_LINK = 2;
const FAR_LINK = 1;

type Candidate = { action: Action; cards: Card[] };

export function chooseBotAction(game: Game, playerId: string): Action {
  const hand = handOf(game, playerId);
  const wild = wildOf(game);
  if (!game.hasDrawn) {
    return bestAllowed(game, playerId, discardTakes(game, hand, wild)) ?? { type: "draw" };
  }
  return (
    bestMeld(hand, wild) ??
    bestAllowed(game, playerId, layOffs(game, hand, wild)) ??
    bestAllowed(game, playerId, jokerSwaps(game, hand, wild)) ??
    worstCardDiscard(game, hand, wild) ?? { type: "playMovementOnly" }
  );
}

export function canBotGoOut(game: Game, playerId: string) {
  const player = game.players.find(({ id }) => id === playerId);
  const top = game.discard.at(-1);
  if (!player || !top || game.phase !== "playing" || player.eliminated || player.sittingOut || player.bluffed) {
    return false;
  }
  if (!canGoOutWithDiscard(game, playerId)) {
    return false;
  }
  return findGoOut([...player.hand, top], game.melds, { mustUse: top, wild: wildOf(game) }) !== undefined;
}

function handOf(game: Game, playerId: string) {
  return game.players.find(({ id }) => id === playerId)?.hand ?? [];
}

function wildOf(game: Game) {
  return game.flipped && lifeJokerFor(game.flipped);
}

function idsOf(cards: Card[]) {
  return cards.map(({ id }) => id);
}

function subsets(cards: Card[], minSize: number, maxSize: number): Card[][] {
  const found: Card[][] = [];
  for (let mask = 0; mask < 1 << cards.length; mask++) {
    const subset = cards.filter((_, index) => mask & (1 << index));
    if (subset.length >= minSize && subset.length <= maxSize) {
      found.push(subset);
    }
  }
  return found;
}

function bestAllowed(game: Game, playerId: string, candidates: Candidate[]): Action | undefined {
  return candidates
    .sort((a, b) => b.cards.length - a.cards.length)
    .find(({ action }) => !("error" in applyAction(game, playerId, action)))?.action;
}

function discardTakes(game: Game, hand: Card[], wild: Wild | undefined): Candidate[] {
  const top = game.discard.at(-1);
  if (!top) {
    return [];
  }
  const newMelds = subsets(hand, 2, hand.length)
    .filter((cards) => createMeld([top, ...cards], { goingOut: hand.length - cards.length <= 1, wild }))
    .map((cards): Candidate => ({ action: { type: "takeDiscard", cardIds: idsOf(cards) }, cards }));
  const extensions = subsets(hand, 0, MAX_EXTRA_CARDS).flatMap((cards) =>
    game.melds.flatMap((meld, meldIndex): Candidate[] => {
      const fits = addToMeld(meld, [top, ...cards], { goingOut: hand.length - cards.length <= 1, wild });
      return fits ? [{ action: { type: "takeDiscard", cardIds: idsOf(cards), meldIndex }, cards }] : [];
    }),
  );
  return [...newMelds, ...extensions];
}

function bestMeld(hand: Card[], wild: Wild | undefined): Action | undefined {
  const melds = subsets(hand, 3, hand.length).filter((cards) => createMeld(cards, { goingOut: hand.length - cards.length <= 1, wild }));
  const [first] = bestCombination(melds, wild);
  return first && { type: "meld", cardIds: idsOf(first) };
}

function bestCombination(melds: Card[][], wild: Wild | undefined): Card[][] {
  let best: Card[][] = [];
  melds.forEach((meld, index) => {
    const compatible = melds.slice(index + 1).filter((other) => !other.some((card) => meld.includes(card)));
    const combination = [meld, ...bestCombination(compatible, wild)];
    if (handPoints(combination.flat(), wild) > handPoints(best.flat(), wild)) {
      best = combination;
    }
  });
  return best;
}

function layOffs(game: Game, hand: Card[], wild: Wild | undefined): Candidate[] {
  return subsets(hand, 1, MAX_EXTRA_CARDS).flatMap((cards) =>
    game.melds.flatMap((meld, meldIndex): Candidate[] => {
      const fits = addToMeld(meld, cards, { goingOut: hand.length - cards.length <= 1, wild });
      return fits ? [{ action: { type: "layOff", cardIds: idsOf(cards), meldIndex }, cards }] : [];
    }),
  );
}

function jokerSwaps(game: Game, hand: Card[], wild: Wild | undefined): Candidate[] {
  return hand.flatMap((card) =>
    game.melds.flatMap((meld, meldIndex) => {
      if (!replaceJoker(meld, card, { wild })) {
        return [];
      }
      const extras = subsets(hand.filter((other) => other !== card), 0, MAX_EXTRA_CARDS);
      const targets = [undefined, ...game.melds.keys()];
      return extras.flatMap((cards) =>
        targets.map((target): Candidate => ({
          action: { type: "layOff", cardIds: [card.id], meldIndex, jokerTo: { meldIndex: target, cardIds: idsOf(cards) } },
          cards: [card, ...cards],
        })),
      );
    }),
  );
}

function worstCardDiscard(game: Game, hand: Card[], wild: Wild | undefined): Action | undefined {
  const [worst] = hand
    .filter((card) => canDiscard(card, game.melds, { wild }))
    .map((card) => ({ card, worth: worthOf(card, hand, wild) }))
    .sort((a, b) => a.worth - b.worth);
  return worst && { type: "discard", cardId: worst.card.id };
}

function worthOf(card: Card, hand: Card[], wild: Wild | undefined) {
  const links = hand.reduce((total, other) => total + linkBetween(card, other, wild), 0);
  return links * LINK_WEIGHT - handPoints([card], wild);
}

function linkBetween(card: Card, other: Card, wild: Wild | undefined) {
  if (card.rank === "JOKER" || other.rank === "JOKER" || isJoker(other, wild)) {
    return 0;
  }
  if (card.rank === other.rank) {
    return card.suit === other.suit ? 0 : CLOSE_LINK;
  }
  if (card.suit !== other.suit) {
    return 0;
  }
  const apart = Math.abs(RANKS.indexOf(card.rank) - RANKS.indexOf(other.rank));
  const distance = Math.min(apart, RANKS.length - apart);
  if (distance === 1) {
    return CLOSE_LINK;
  }
  return distance === 2 ? FAR_LINK : 0;
}
