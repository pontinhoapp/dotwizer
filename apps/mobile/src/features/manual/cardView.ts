import { cardById } from "@pontinho/rules";
import type { CardView } from "@/shared/cards/Card";
import manual from "@/messages/manual.json";

const RANK_NAMES: Record<string, string> = manual.ranks;

export function cardView(id: string): CardView {
  const card = cardById(id);
  if (card.rank === "JOKER") {
    return { ...card, suit: "" };
  }
  return card;
}

export function cardNames(ids: string[]) {
  return ids.map(cardName).join(", ");
}

function cardName(id: string) {
  const card = cardById(id);
  if (card.rank === "JOKER") {
    return manual.joker;
  }
  return manual.cardName.replace("{rank}", RANK_NAMES[card.rank] ?? card.rank).replace("{suit}", manual.suits[card.suit]);
}
