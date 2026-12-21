import { StyleSheet, Text, useWindowDimensions, View } from "react-native";
import Animated, { useReducedMotion, type CSSTransitionProperties } from "react-native-reanimated";
import { cardById, handPoints, lifeJokerFor, type Wild } from "@pontinho/rules";
import { Card, CARD_RATIO, CardBack, WildContext } from "@/shared/cards/Card";
import { colors, feltBackground } from "@/shared/theme/colors";
import { fonts } from "@/shared/theme/fonts";
import { useFeltColor } from "@/shared/theme/useFeltColor";
import manual from "@/messages/manual.json";
import { cardView } from "./cardView";
import type { Frame } from "./steps";

const MAX_SCREEN_WIDTH = 480;
const SCREEN_PADDING = 40;
const CARD_WIDTH = 44;
const CARD_HEIGHT = CARD_WIDTH * CARD_RATIO;
const MELD_STEP = 22;
const MELD_GAP = 14;
const PILE_GAP = 28;
const HAND_STEP = CARD_WIDTH + 6;
const LABEL_HEIGHT = 20;
const ROW_HEIGHT = LABEL_HEIGHT + CARD_HEIGHT + 8;
const MOVE_MS = 500;
const STAGGER_MS = 60;

type Row = "table" | "piles" | "hand";
type Place = { x: number; y: number; order: number; faceDown: boolean };

const ROW_LABELS: Record<"table" | "hand", string> = { table: manual.table, hand: manual.hand };

function cardIdsOf({ table = [], stock = [], discard = [], flipped, hand = [] }: Frame) {
  return [...table.flat(), ...stock, ...discard, ...(flipped ? [flipped] : []), ...hand];
}

function rowsOf(frames: Frame[]): Row[] {
  const rows: Record<Row, boolean> = {
    table: frames.some(({ table }) => table),
    piles: frames.some(({ stock, discard, flipped }) => stock ?? discard ?? flipped),
    hand: frames.some(({ hand }) => hand),
  };
  const order: Row[] = ["table", "piles", "hand"];
  return order.filter((row) => rows[row]);
}

function pileX(position: number, count: number, width: number) {
  const pilesWidth = count * CARD_WIDTH + (count - 1) * PILE_GAP;
  return (width - pilesWidth) / 2 + position * (CARD_WIDTH + PILE_GAP);
}

function pilesOf(frames: Frame[]) {
  const withFlipped = frames.some(({ flipped }) => flipped);
  return withFlipped ? [manual.flipped, manual.stock] : [manual.stock, manual.discard];
}

function placeCards({ table = [], stock = [], discard = [], flipped, hand = [] }: Frame, frames: Frame[], width: number) {
  const rows = rowsOf(frames);
  const piles = pilesOf(frames);
  const cardY = (row: Row) => rows.indexOf(row) * ROW_HEIGHT + LABEL_HEIGHT;
  const places = new Map<string, Place>();

  const tableWidth = table.reduce((total, meld) => total + CARD_WIDTH + (meld.length - 1) * MELD_STEP, (table.length - 1) * MELD_GAP);
  let meldX = (width - tableWidth) / 2;
  for (const meld of table) {
    meld.forEach((id, order) => places.set(id, { x: meldX + order * MELD_STEP, y: cardY("table"), order, faceDown: false }));
    meldX += CARD_WIDTH + (meld.length - 1) * MELD_STEP + MELD_GAP;
  }

  const pilePlace = (label: string) => ({ x: pileX(piles.indexOf(label), piles.length, width), y: cardY("piles") });
  stock.forEach((id) => places.set(id, { ...pilePlace(manual.stock), order: 0, faceDown: true }));
  discard.forEach((id, order) => places.set(id, { ...pilePlace(manual.discard), order, faceDown: false }));
  if (flipped) {
    places.set(flipped, { ...pilePlace(manual.flipped), order: 0, faceDown: false });
  }

  const handStep = Math.min(HAND_STEP, (width - SCREEN_PADDING - CARD_WIDTH) / Math.max(hand.length - 1, 1));
  const handX = (width - CARD_WIDTH - (hand.length - 1) * handStep) / 2;
  hand.forEach((id, order) => places.set(id, { x: handX + order * handStep, y: cardY("hand"), order, faceDown: false }));
  return places;
}

function wildFor(flipped: string | undefined): Wild | undefined {
  const card = flipped && cardById(flipped);
  if (!card || card.rank === "JOKER") {
    return undefined;
  }
  return lifeJokerFor(card);
}

export function CardTable({ frames, frame }: { frames: Frame[]; frame: Frame }) {
  const window = useWindowDimensions();
  const { felt } = useFeltColor();
  const width = Math.min(window.width, MAX_SCREEN_WIDTH) - SCREEN_PADDING;
  const rows = rowsOf(frames);
  const piles = pilesOf(frames);
  const cardIds = [...new Set(frames.flatMap(cardIdsOf))];
  const places = placeCards(frame, frames, width);

  if (cardIds.length === 0) {
    return null;
  }
  return (
    <WildContext value={wildFor(frame.flipped)}>
      <View style={[styles.felt, feltBackground(felt), { height: rows.length * ROW_HEIGHT + 4 }]}>
        {rows.map((row, index) => (
          <View key={row} style={[styles.row, { top: index * ROW_HEIGHT }]}>
            {row !== "piles" && <Text style={styles.label}>{ROW_LABELS[row]}</Text>}
            {row === "piles" &&
              piles.map((label, position) => (
                <View key={label} style={[styles.pile, { left: pileX(position, piles.length, width) }]}>
                  <Text style={styles.label}>{label}</Text>
                  {label === manual.stock ? <CardBack width={CARD_WIDTH} /> : <View style={styles.empty} />}
                </View>
              ))}
          </View>
        ))}
        {cardIds.map((id) => (
          <MovingCard key={id} id={id} place={places.get(id)} width={width} showPoints={frame.showPoints === true} />
        ))}
      </View>
    </WildContext>
  );
}

type MovingCardProps = { id: string; place?: Place; width: number; showPoints: boolean };

function MovingCard({ id, place, width, showPoints }: MovingCardProps) {
  const reduceMotion = useReducedMotion();
  const { x, y, order, faceDown } = place ?? { x: (width - CARD_WIDTH) / 2, y: -CARD_HEIGHT, order: 0, faceDown: false };
  const slide: CSSTransitionProperties = { transitionProperty: ["transform", "opacity"], transitionDuration: `${MOVE_MS}ms`, transitionDelay: `${order * STAGGER_MS}ms`, transitionTimingFunction: "ease-out" };

  return (
    <Animated.View style={[styles.card, { zIndex: order + 1, opacity: place ? 1 : 0, transform: [{ translateX: x }, { translateY: y }] }, !reduceMotion && slide]}>
      {faceDown ? <CardBack width={CARD_WIDTH} /> : <Card card={cardView(id)} width={CARD_WIDTH} />}
      {showPoints && (
        <View style={styles.points}>
          <Text style={styles.pointsText}>{handPoints([cardById(id)])}</Text>
        </View>
      )}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  felt: { alignSelf: "stretch", borderRadius: 20, overflow: "hidden" },
  row: { position: "absolute", left: 0, right: 0 },
  label: { height: LABEL_HEIGHT, paddingTop: 4, textAlign: "center", color: colors.feltSoft, fontSize: 11, lineHeight: 14, fontFamily: fonts.semibold },
  pile: { position: "absolute", top: 0, width: CARD_WIDTH, alignItems: "center", overflow: "visible" },
  empty: { width: CARD_WIDTH, height: CARD_HEIGHT, borderRadius: 4, borderWidth: 1, borderColor: colors.turnOrder, borderStyle: "dashed" },
  card: { position: "absolute", top: 0, left: 0 },
  points: { position: "absolute", bottom: 4, alignSelf: "center", minWidth: 28, paddingHorizontal: 6, paddingVertical: 2, borderRadius: 10, backgroundColor: colors.night, borderWidth: 1, borderColor: colors.action, alignItems: "center" },
  pointsText: { color: colors.action, fontSize: 12, fontFamily: fonts.bold },
});
