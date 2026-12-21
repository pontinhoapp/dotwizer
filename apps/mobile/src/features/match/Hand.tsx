import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useWindowDimensions, View, type HostInstance } from "react-native";
import { GestureDetector, useExclusiveGestures, usePanGesture, useTapGesture } from "react-native-gesture-handler";
import Animated, { useAnimatedStyle, useSharedValue, withSpring, withTiming, type SharedValue } from "react-native-reanimated";
import { Card, type CardView, CARD_RATIO } from "@/shared/cards/Card";

const MAX_CARD_WIDTH = 74;
const MAX_STEP_RATIO = 0.5;
const FAN_DEGREES_PER_CARD = 3.5;
const FAN_DROP_PER_CARD = 1.6;
const SIDE_PADDING = 56;
const DRAG_START_DISTANCE = 6;
const SELECTED_LIFT = -14;
const NEIGHBOR_SHIFT_MS = 150;
const PLAY_HOLD_MS = 300;
const RETURN_MS = 220;
const MAKE_ROOM_MS = 300;

type Props = {
  cards: readonly CardView[];
  selectedIds: string[];
  hiddenId?: string;
  onToggle: (cardId: string) => void;
  onDropOutside: (cardId: string, x: number, y: number) => void;
  onCardView: (cardId: string, view: HostInstance | null) => void;
};

export function handCardWidth(windowWidth: number) {
  return Math.min(MAX_CARD_WIDTH, windowWidth * 0.19);
}

export function lastCardTilt(count: number) {
  return ((count - 1) / 2) * FAN_DEGREES_PER_CARD;
}

function arrange(cards: readonly CardView[], order: string[]) {
  const kept = order.map((id) => cards.find((card) => card.id === id)).filter((card) => card !== undefined);
  const added = cards.filter((card) => !order.includes(card.id));
  return [...kept, ...added];
}

function move(ids: string[], from: number, to: number) {
  const moved = [...ids];
  const [id] = moved.splice(from, 1);
  moved.splice(to, 0, id);
  return moved;
}

export function Hand({ cards, selectedIds, hiddenId, onToggle, onDropOutside, onCardView }: Props) {
  const [order, setOrder] = useState<string[]>([]);
  const { width } = useWindowDimensions();
  const dragIndex = useSharedValue(-1);
  const hoverIndex = useSharedValue(-1);
  const cardWidth = handCardWidth(width);
  const arranged = arrange(cards, order);
  const step = Math.min(cardWidth * MAX_STEP_RATIO, (width - SIDE_PADDING - cardWidth) / Math.max(arranged.length - 1, 1));
  const handWidth = cardWidth + step * (arranged.length - 1);
  const edgeDistance = (arranged.length - 1) / 2;
  const fanHeight = edgeDistance * edgeDistance * FAN_DROP_PER_CARD;

  function drop(from: number, to: number) {
    setOrder(move(arranged.map((card) => card.id), from, to));
  }

  return (
    <View style={{ height: cardWidth * CARD_RATIO + fanHeight + 28, width: handWidth, alignSelf: "center" }}>
      {arranged.map((card, index) => (
        <DraggableCard
          key={card.id}
          card={card}
          index={index}
          step={step}
          count={arranged.length}
          cardWidth={cardWidth}
          selected={selectedIds.includes(card.id)}
          hidden={card.id === hiddenId}
          dragIndex={dragIndex}
          hoverIndex={hoverIndex}
          onTap={() => onToggle(card.id)}
          onDrop={drop}
          onDropOutside={onDropOutside}
          onView={(view) => onCardView(card.id, view)}
        />
      ))}
    </View>
  );
}

type DraggableCardProps = {
  card: CardView;
  index: number;
  step: number;
  count: number;
  cardWidth: number;
  selected: boolean;
  hidden: boolean;
  dragIndex: SharedValue<number>;
  hoverIndex: SharedValue<number>;
  onTap: () => void;
  onDrop: (from: number, to: number) => void;
  onDropOutside: (cardId: string, x: number, y: number) => void;
  onView: (view: HostInstance | null) => void;
};

function DraggableCard({ card, index, step, count, cardWidth, selected, hidden, dragIndex, hoverIndex, onTap, onDrop, onDropOutside, onView }: DraggableCardProps) {
  const offsetX = useSharedValue(0);
  const offsetY = useSharedValue(0);
  const lift = useSharedValue(0);
  const fromCenter = index - (count - 1) / 2;
  const slot = useSharedValue(fromCenter);
  const slotX = useSharedValue(fromCenter * step);
  const shownCount = useRef(count);
  const dropped = useRef(false);
  const returnTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const leaveHandDistance = cardWidth * CARD_RATIO * 0.9;

  useLayoutEffect(() => {
    const makingRoom = shownCount.current !== count;
    shownCount.current = count;
    slot.set(makingRoom ? withTiming(fromCenter, { duration: MAKE_ROOM_MS }) : fromCenter);
    slotX.set(makingRoom ? withTiming(fromCenter * step, { duration: MAKE_ROOM_MS }) : fromCenter * step);
  }, [count, fromCenter, slot, slotX, step]);

  useEffect(() => {
    lift.set(withSpring(selected ? SELECTED_LIFT : 0, { duration: 250, dampingRatio: 0.65 }));
  }, [selected, lift]);

  useEffect(
    () => () => {
      if (returnTimer.current) {
        clearTimeout(returnTimer.current);
        dragIndex.set(-1);
        hoverIndex.set(-1);
      }
    },
    [dragIndex, hoverIndex],
  );

  function release() {
    returnTimer.current = undefined;
    dragIndex.set(-1);
    hoverIndex.set(-1);
  }

  function returnToHand() {
    offsetX.set(withTiming(0, { duration: RETURN_MS }));
    offsetY.set(withTiming(0, { duration: RETURN_MS }));
    returnTimer.current = setTimeout(release, RETURN_MS);
  }

  const pan = usePanGesture({
    runOnJS: true,
    minDistance: DRAG_START_DISTANCE,
    onActivate: () => {
      clearTimeout(returnTimer.current);
      returnTimer.current = undefined;
      dropped.current = false;
      dragIndex.set(index);
      hoverIndex.set(index);
    },
    onUpdate: (event) => {
      offsetX.set(event.translationX);
      offsetY.set(event.translationY);
      hoverIndex.set(Math.min(Math.max(Math.round((index * step + event.translationX) / step), 0), count - 1));
    },
    onDeactivate: (event) => {
      if (dropped.current || event.canceled) {
        return;
      }
      dropped.current = true;
      if (event.translationY < -leaveHandDistance) {
        offsetX.set(event.translationX);
        offsetY.set(event.translationY);
        hoverIndex.set(index);
        returnTimer.current = setTimeout(returnToHand, PLAY_HOLD_MS);
        onDropOutside(card.id, event.absoluteX, event.absoluteY);
        return;
      }
      onDrop(index, hoverIndex.get());
    },
    onFinalize: () => {
      if (returnTimer.current) {
        return;
      }
      offsetX.set(0);
      offsetY.set(0);
      release();
    },
  });

  const tap = useTapGesture({
    runOnJS: true,
    onDeactivate: (event) => {
      if (event.canceled) {
        return;
      }
      onTap();
    },
  });

  const gesture = useExclusiveGestures(pan, tap);

  const animatedStyle = useAnimatedStyle(() => {
    const fanRotation = `${slot.get() * FAN_DEGREES_PER_CARD}deg`;
    const fanDrop = slot.get() * slot.get() * FAN_DROP_PER_CARD;
    if (dragIndex.get() === index) {
      return {
        zIndex: 100,
        transform: [{ translateX: slotX.get() + offsetX.get() }, { translateY: offsetY.get() }, { rotate: "0deg" }, { scale: 1.08 }],
      };
    }
    if (dragIndex.get() === -1) {
      return { zIndex: index, transform: [{ translateX: slotX.get() }, { translateY: fanDrop + lift.get() }, { rotate: fanRotation }, { scale: 1 }] };
    }
    const shiftsLeft = dragIndex.get() < index && index <= hoverIndex.get();
    const shiftsRight = hoverIndex.get() <= index && index < dragIndex.get();
    const shift = (shiftsLeft ? -step : 0) + (shiftsRight ? step : 0);
    return {
      zIndex: index,
      transform: [
        { translateX: withTiming(slotX.get() + shift, { duration: NEIGHBOR_SHIFT_MS }) },
        { translateY: fanDrop + lift.get() },
        { rotate: fanRotation },
        { scale: 1 },
      ],
    };
  });

  return (
    <GestureDetector gesture={gesture}>
      <Animated.View ref={onView} style={[{ position: "absolute", top: 16, left: "50%", marginLeft: -cardWidth / 2, transformOrigin: "bottom center", opacity: hidden ? 0 : 1 }, animatedStyle]}>
        <Card card={card} width={cardWidth} selected={selected} />
      </Animated.View>
    </GestureDetector>
  );
}
