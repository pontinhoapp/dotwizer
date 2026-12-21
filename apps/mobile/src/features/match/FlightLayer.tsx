import { useEffect, useRef, useState } from "react";
import { StyleSheet, View, type HostInstance } from "react-native";
import Animated, { Easing, ReduceMotion, useAnimatedStyle, useSharedValue, withDelay, withTiming } from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";
import { Card, CardBack, type CardView, CARD_RATIO } from "@/shared/cards/Card";
import type { Rect } from "./areas";

export const TABLE_CARD_WIDTH = 50;
const MIN_FLIGHT_MS = 520;
const FLIGHT_MS_PER_POINT = 0.3;
const MAX_FLIGHT_MS = 850;
const FLIGHT_EASING = Easing.bezier(0.35, 0, 0.2, 1);
const ARC_RATIO = 0.14;
const MAX_ARC = 40;
const ARC_TILT = -4;
const ARC_GROWTH = 0.06;

export type Landing = { rect: Rect; tilt: number };

export type Flight = {
  id: number;
  card?: CardView;
  covered?: CardView;
  handBeforeDraw?: string[];
  reveal?: () => Promise<CardView | undefined>;
  from: Promise<Rect>;
  to: () => Promise<Landing>;
  startWidth: number;
  endWidth: number;
  startTilt: number;
  delay: number;
};

type Point = { x: number; y: number };
type End = Point & { tilt: number };
type Props = { flights: Flight[]; onLanded: (id: number) => void };

export function FlightLayer({ flights, onLanded }: Props) {
  const ref = useRef<HostInstance>(null);
  const [origin, setOrigin] = useState({ x: 0, y: 0 });

  function measure() {
    ref.current?.measureInWindow((x, y) => setOrigin({ x, y }));
  }

  return (
    <View ref={ref} onLayout={measure} pointerEvents="none" style={StyleSheet.absoluteFill}>
      {flights.map((flight) => (
        <FlightPath key={flight.id} flight={flight} origin={origin} onLanded={onLanded} />
      ))}
    </View>
  );
}

function centerOf(rect: Rect) {
  return { x: rect.x + rect.width / 2, y: rect.y + rect.height / 2 };
}

function FlightPath({ flight, origin, onLanded }: { flight: Flight; origin: Point; onLanded: (id: number) => void }) {
  const [start, setStart] = useState<Point>();
  const [end, setEnd] = useState<End>();
  const [face, setFace] = useState({ ready: flight.reveal === undefined, card: flight.card });

  useEffect(() => {
    let active = true;
    flight.from.then((from) => active && setStart(centerOf(from)));
    flight.to().then(({ rect, tilt }) => active && setEnd({ ...centerOf(rect), tilt }));
    flight.reveal?.().then((card) => active && setFace({ ready: true, card }));
    return () => {
      active = false;
    };
  }, [flight]);

  return start && face.ready && <FlyingCard flight={flight} card={face.card} origin={origin} start={start} end={end} onLanded={onLanded} />;
}

type FlyingCardProps = { flight: Flight; card?: CardView; origin: Point; start: Point; end?: End; onLanded: (id: number) => void };

function FlyingCard({ flight, card, origin, start, end, onLanded }: FlyingCardProps) {
  const progress = useSharedValue(0);
  const ready = end !== undefined;
  const { startTilt } = flight;
  const turn = ready ? end.tilt - startTilt : 0;
  const width = Math.max(flight.startWidth, flight.endWidth);
  const startScale = flight.startWidth / width;
  const endScale = flight.endWidth / width;
  const travelX = ready ? end.x - start.x : 0;
  const travelY = ready ? end.y - start.y : 0;
  const distance = Math.hypot(travelX, travelY);
  const arc = Math.min(MAX_ARC, distance * ARC_RATIO);
  const duration = Math.min(MAX_FLIGHT_MS, MIN_FLIGHT_MS + distance * FLIGHT_MS_PER_POINT);

  useEffect(() => {
    if (!ready) {
      return;
    }
    progress.set(
      withDelay(
        flight.delay,
        withTiming(1, { duration, easing: FLIGHT_EASING, reduceMotion: ReduceMotion.Never }, (finished) => {
          if (finished) {
            scheduleOnRN(onLanded, flight.id);
          }
        }),
        ReduceMotion.Never,
      ),
    );
  }, [duration, flight, onLanded, progress, ready]);

  const style = useAnimatedStyle(() => {
    const height = Math.sin(progress.get() * Math.PI);
    return {
      transform: [
        { translateX: travelX * progress.get() },
        { translateY: travelY * progress.get() - arc * height },
        { rotate: `${startTilt + turn * progress.get() + ARC_TILT * height}deg` },
        { scale: startScale + (endScale - startScale) * progress.get() + ARC_GROWTH * height },
      ],
    };
  });

  return (
    <Animated.View style={[{ position: "absolute", left: start.x - origin.x - width / 2, top: start.y - origin.y - (width * CARD_RATIO) / 2 }, style]}>
      {card ? <Card card={card} width={width} /> : <CardBack width={width} />}
    </Animated.View>
  );
}
