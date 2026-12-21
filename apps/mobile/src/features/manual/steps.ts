import {
  canDiscard,
  cardById,
  createMeld,
  ELIMINATION_POINTS,
  findGoOut,
  handPoints,
  isJoker,
  lifeJokerFor,
  returnPoints,
  settleRound,
  WIN_BONUS_POINTS,
  type Meld,
} from "@pontinho/rules";
import manual from "@/messages/manual.json";

export type Scoreboard = { unit: string; max: number; limit?: number; rows: { name: string; value: number }[] };
export type Frame = {
  caption: string;
  table?: string[][];
  stock?: string[];
  discard?: string[];
  flipped?: string;
  hand?: string[];
  showPoints?: boolean;
  scoreboard?: Scoreboard;
};
export type Answer = { cards?: string[]; text?: string; right: boolean; why: string };
export type Question = { text: string; given?: string[][]; answers: Answer[] };
export type Step = { title: string; text: string; frames: Frame[]; question?: Question };

const { steps } = manual;
const JOKER = "JOKER-1-1";

function toCards(ids: string[]) {
  return ids.map(cardById);
}

function isMeld(ids: string[]) {
  return createMeld(toCards(ids)) !== undefined;
}

function points(value: number) {
  return manual.points.replace("{points}", String(value));
}

function chips(value: number) {
  return manual.chips.replace("{chips}", String(value));
}

function goalStep(): Step {
  const melds = [
    ["7-spades-1", "7-hearts-1", "7-diamonds-1"],
    ["4-hearts-1", "5-hearts-1", "6-hearts-1"],
    ["J-diamonds-1", "Q-diamonds-1", "K-diamonds-1"],
  ];
  const dealt = [0, 1, 2].flatMap((position) => melds.map((meld) => meld[position]));
  const drawn = "2-clubs-1";
  const [deck, deal, draw, meld, goOut] = steps.goal.captions;
  return {
    ...steps.goal,
    frames: [
      { caption: deck, stock: [...dealt, drawn] },
      { caption: deal, stock: [drawn], hand: dealt },
      { caption: draw, hand: [...dealt, drawn] },
      { caption: meld, table: melds, hand: [drawn] },
      { caption: goOut, table: melds, discard: [drawn] },
    ],
  };
}

function setStep(): Step {
  const { captions, question, answers } = steps.set;
  const set = ["8-spades-1", "8-hearts-1", "8-diamonds-1"];
  const given = ["9-spades-1", "9-hearts-1"];
  return {
    ...steps.set,
    frames: [
      { caption: captions[0], hand: set },
      { caption: captions[1], table: [set] },
      { caption: captions[2], table: [set, ["J-spades-1", "J-hearts-1", "J-diamonds-1", "J-clubs-1"]] },
    ],
    question: {
      text: question,
      given: [given],
      answers: ["9-spades-2", "9-diamonds-1", JOKER].map((id, index) => ({ cards: [id], right: isMeld([...given, id]), why: answers[index] })),
    },
  };
}

function runStep(): Step {
  const { captions, question, answers } = steps.run;
  const run = ["5-hearts-1", "6-hearts-1", "7-hearts-1"];
  const aceLow = ["A-spades-1", "2-spades-1", "3-spades-1"];
  const aceHigh = ["Q-diamonds-1", "K-diamonds-1", "A-diamonds-1"];
  const options = [
    ["K-clubs-1", "A-clubs-1", "2-clubs-1"],
    ["10-hearts-1", "J-hearts-1", "Q-diamonds-1"],
    ["Q-clubs-1", "K-clubs-1", "A-clubs-1"],
  ];
  return {
    ...steps.run,
    frames: [
      { caption: captions[0], hand: ["7-hearts-1", "5-hearts-1", "6-hearts-1"] },
      { caption: captions[1], table: [run] },
      { caption: captions[2], table: [run, aceLow] },
      { caption: captions[3], table: [run, aceLow, aceHigh] },
    ],
    question: { text: question, answers: options.map((cards, index) => ({ cards, right: isMeld(cards), why: answers[index] })) },
  };
}

function jokerStep(): Step {
  const { captions, question, answers } = steps.joker;
  const others = ["5-clubs-1", "9-diamonds-1", "J-diamonds-1", "2-spades-1"];
  const withJoker = ["4-clubs-1", JOKER, "6-clubs-1"];
  const options = [
    ["5-spades-1", "6-spades-1", JOKER],
    ["5-spades-1", JOKER, "7-spades-1"],
    ["5-spades-1", "5-hearts-1", JOKER],
  ];
  return {
    ...steps.joker,
    frames: [
      { caption: captions[0], hand: ["4-clubs-1", "6-clubs-1", JOKER] },
      { caption: captions[1], table: [withJoker] },
      { caption: captions[2], table: [withJoker], hand: others },
      { caption: captions[3], table: [["4-clubs-1", "5-clubs-1", "6-clubs-1"], ["9-diamonds-1", JOKER, "J-diamonds-1"]], hand: ["2-spades-1"] },
    ],
    question: { text: question, answers: options.map((cards, index) => ({ cards, right: isMeld(cards), why: answers[index] })) },
  };
}

function wildStep(): Step {
  const { captions, question, answers } = steps.wild;
  const flipped = "8-hearts-1";
  const wild = lifeJokerFor({ rank: "K", suit: "spades" });
  return {
    ...steps.wild,
    frames: [
      { caption: captions[0], stock: [flipped], hand: ["4-spades-1", "6-spades-1", "9-diamonds-1", "K-hearts-1"] },
      { caption: captions[1], flipped, hand: ["4-spades-1", "6-spades-1", "9-diamonds-1", "K-hearts-1"] },
      { caption: captions[2], flipped, table: [["4-spades-1", "9-diamonds-1", "6-spades-1"]], hand: ["K-hearts-1"] },
    ],
    question: {
      text: question,
      given: [["K-spades-1"]],
      answers: ["A-clubs-1", "A-hearts-1", "Q-spades-1"].map((id, index) => ({ cards: [id], right: isJoker(cardById(id), wild), why: answers[index] })),
    },
  };
}

function turnStep(): Step {
  const { captions, question, answers } = steps.turn;
  const run = ["4-clubs-1", "5-clubs-1", "6-clubs-1"];
  const discarded = "8-diamonds-1";
  const options = [
    ["9-diamonds-1", "10-diamonds-1"],
    ["8-hearts-1", "K-spades-1"],
    ["7-diamonds-1", "10-diamonds-1"],
  ];
  return {
    ...steps.turn,
    frames: [
      { caption: captions[0], stock: ["3-diamonds-1"], discard: ["6-clubs-1"], hand: ["4-clubs-1", "5-clubs-1", "9-spades-1", "Q-spades-1", "K-hearts-1"] },
      { caption: captions[1], table: [run], stock: ["3-diamonds-1"], hand: ["9-spades-1", "Q-spades-1", "K-hearts-1"] },
      { caption: captions[2], table: [run], stock: ["3-diamonds-1"], discard: ["K-hearts-1"], hand: ["9-spades-1", "Q-spades-1"] },
      { caption: captions[3], table: [run], discard: ["K-hearts-1", "2-hearts-1"], hand: ["9-spades-1", "Q-spades-1", "3-diamonds-1"] },
    ],
    question: {
      text: question,
      given: [[discarded]],
      answers: options.map((cards, index) => ({ cards, right: isMeld([discarded, ...cards]), why: answers[index] })),
    },
  };
}

function discardStep(): Step {
  const { captions, question, answers } = steps.discard;
  const set = ["7-spades-1", "7-hearts-1", "7-diamonds-1"];
  const run = ["4-clubs-1", "5-clubs-1", "6-clubs-1"];
  const given = [
    ["10-spades-1", "10-hearts-1", "10-diamonds-1"],
    ["4-hearts-1", "5-hearts-1", "6-hearts-1"],
  ];
  const table = given.map((ids) => createMeld(toCards(ids))).filter((meld): meld is Meld => meld !== undefined);
  return {
    ...steps.discard,
    frames: [
      { caption: captions[0], table: [set, run], hand: ["3-clubs-1", "7-hearts-2", "Q-spades-1", "K-diamonds-1"] },
      { caption: captions[1], table: [set, ["3-clubs-1", ...run]], hand: ["7-hearts-2", "Q-spades-1", "K-diamonds-1"] },
      { caption: captions[2], table: [[...set, "7-hearts-2"], ["3-clubs-1", ...run]], hand: ["Q-spades-1", "K-diamonds-1"] },
      { caption: captions[3], table: [[...set, "7-hearts-2"], ["3-clubs-1", ...run]], discard: ["K-diamonds-1"], hand: ["Q-spades-1"] },
    ],
    question: {
      text: question,
      given,
      answers: ["10-clubs-1", "7-hearts-1", JOKER].map((id, index) => ({ cards: [id], right: canDiscard(cardById(id), table), why: answers[index] })),
    },
  };
}

function goOutStep(): Step {
  const { captions, question, answers } = steps.goOut;
  const set = ["Q-spades-1", "Q-hearts-1", "Q-diamonds-1"];
  const run = ["8-diamonds-1", "9-diamonds-1", JOKER];
  const hand = ["6-clubs-1", "7-clubs-1", "8-clubs-1", "8-hearts-1"];
  const winningDiscard = findGoOut(toCards(hand), [])?.discard;
  return {
    ...steps.goOut,
    frames: [
      { caption: captions[0], table: [set], stock: ["K-clubs-1"], hand: run },
      { caption: captions[1], table: [set], hand: [...run, "K-clubs-1"] },
      { caption: captions[2], table: [set, run], hand: ["K-clubs-1"] },
      { caption: captions[3], table: [set, run], discard: ["K-clubs-1"] },
    ],
    question: { text: question, answers: hand.map((id, index) => ({ cards: [id], right: id === winningDiscard?.id, why: answers[index] })) },
  };
}

function outOfTurnStep(): Step {
  const { captions, question, answers } = steps.outOfTurn;
  const table = [["4-spades-1", "5-spades-1", "6-spades-1", "7-spades-1"]];
  const hand = ["10-clubs-1", "J-clubs-1", "3-spades-1", "3-hearts-1", "3-diamonds-1"];
  const free = "7-diamonds-1";
  const options = [
    ["5-diamonds-1", "6-diamonds-1", "K-spades-1", "2-clubs-1"],
    ["5-diamonds-1", "6-diamonds-1", "K-spades-1"],
    ["7-hearts-1", "8-spades-1", "9-clubs-1"],
  ];
  return {
    ...steps.outOfTurn,
    frames: [
      { caption: captions[0], table, stock: ["5-diamonds-1"], discard: ["Q-clubs-1"], hand },
      { caption: captions[1], table, discard: ["Q-clubs-1"], hand },
      { caption: captions[2], table: [...table, ["10-clubs-1", "J-clubs-1", "Q-clubs-1"], ["3-spades-1", "3-hearts-1", "3-diamonds-1"]] },
    ],
    question: {
      text: question,
      given: [[free]],
      answers: options.map((cards, index) => ({
        cards,
        right: findGoOut(toCards([...cards, free]), [], { mustUse: cardById(free) }) !== undefined,
        why: answers[index],
      })),
    },
  };
}

function pointsStep(): Step {
  const { captions, question, answers } = steps.points;
  const hand = ["7-clubs-1", "K-diamonds-1", "A-spades-1", JOKER];
  const given = ["A-hearts-1", "Q-spades-1", "5-diamonds-1"];
  const total = handPoints(toCards(given));
  return {
    ...steps.points,
    frames: captions.map((caption, index) => ({
      caption: caption.replace("{points}", String(handPoints(toCards(hand)))),
      hand: hand.slice(0, index + 1),
      showPoints: true,
    })),
    question: {
      text: question,
      given: [given],
      answers: [16, 30, 32].map((value, index) => ({ text: points(value), right: value === total, why: answers[index] })),
    },
  };
}

function pointsToReturn(staying: number[]) {
  return returnPoints(staying.map((value) => ({ points: value, eliminated: false, awaitingReturn: false })));
}

function limitStep(): Step {
  const { captions, question, answers } = steps.limit;
  const returned = pointsToReturn([71, 87]);
  const scores = [
    [78, 62, 87],
    [ELIMINATION_POINTS, 62, 87],
    [104, 71, 87],
    [returned, 71, 87],
  ];
  return {
    ...steps.limit,
    frames: scores.map(([you, ana, beto], index) => ({
      caption: captions[index].replace("{points}", String(returned)),
      scoreboard: {
        unit: manual.points,
        max: 120,
        limit: ELIMINATION_POINTS,
        rows: [
          { name: manual.you, value: you },
          { name: manual.ana, value: ana },
          { name: manual.beto, value: beto },
        ],
      },
    })),
    question: {
      text: question,
      answers: [40, 95, 100].map((value, index) => ({ text: points(value), right: value === pointsToReturn([40, 95]), why: answers[index] })),
    },
  };
}

function payRound(startBalance: number, owedPoints: number, pointValue: number) {
  const { finances } = settleRound({
    finances: [
      { playerId: "you", startBalance, result: 0, deficit: 0 },
      { playerId: "ana", startBalance, result: 0, deficit: 0 },
    ],
    handPoints: { you: owedPoints },
    winnerId: "ana",
    pointValue,
  });
  const [you, ana] = finances.map(({ result }) => startBalance + result);
  return { you, ana, paid: startBalance - you };
}

function chipsStep(): Step {
  const { text, captions, question, answers } = steps.chips;
  const hand = ["K-diamonds-1", "8-spades-1", "5-clubs-1"];
  const total = handPoints(toCards(hand));
  const pointValue = 5;
  const balance = 1000;
  const after = payRound(balance, total, pointValue);
  const balances = [{ you: balance, ana: balance }, after];
  const { paid } = payRound(200, 30, 10);
  return {
    ...steps.chips,
    text: text.replace("{bonus}", String(WIN_BONUS_POINTS)),
    frames: balances.map(({ you, ana }, index) => ({
      caption: captions[index].replace("{points}", String(total)).replace("{pointValue}", String(pointValue)).replace("{chips}", String(after.paid)),
      hand,
      showPoints: true,
      scoreboard: {
        unit: manual.chips,
        max: 1200,
        rows: [
          { name: manual.you, value: you },
          { name: manual.ana, value: ana },
        ],
      },
    })),
    question: { text: question, answers: [300, 200, 0].map((value, index) => ({ text: chips(value), right: value === paid, why: answers[index] })) },
  };
}

export const STEPS: Step[] = [
  goalStep(),
  setStep(),
  runStep(),
  jokerStep(),
  wildStep(),
  turnStep(),
  discardStep(),
  goOutStep(),
  outOfTurnStep(),
  pointsStep(),
  limitStep(),
  chipsStep(),
];
