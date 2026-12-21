import { StyleSheet, View } from "react-native";
import Animated, { useReducedMotion } from "react-native-reanimated";
import { LEVEL_STREAK_DAYS, RANKS } from "@pontinho/rules";
import { Card, CardBack } from "@/shared/cards/Card";
import { Icon } from "@/shared/ui/Icon";
import { colors } from "@/shared/theme/colors";
import { ClosedCard } from "./ClosedCard";

const CARDS = RANKS.slice(0, LEVEL_STREAK_DAYS).map((rank) => ({ id: `${rank}-hearts-1`, rank, suit: "hearts" }));
const MIDDLE = (LEVEL_STREAK_DAYS - 1) / 2;
const TILT_DEGREES = 5;
const ARC = 0.035;
const OVERLAP = 0.1;
const LIFT = 0.16;
const STAMP_SIZE = 34;
const BACK_TURN = {
  animationName: { from: { transform: [{ rotateY: "0deg" }] }, to: { transform: [{ rotateY: "90deg" }] } },
  animationDuration: "180ms",
  animationDelay: "350ms",
  animationTimingFunction: "ease-in",
  animationFillMode: "both",
} as const;
const FACE_TURN = {
  animationName: { from: { transform: [{ rotateY: "-90deg" }] }, to: { transform: [{ rotateY: "0deg" }] } },
  animationDuration: "260ms",
  animationDelay: "530ms",
  animationTimingFunction: "ease-out",
  animationFillMode: "both",
} as const;
const STAMP_ENTRANCE = {
  animationName: { from: { opacity: 0, transform: [{ scale: 1.8 }] }, to: { opacity: 1, transform: [{ scale: 1 }] } },
  animationDuration: "220ms",
  animationDelay: "800ms",
  animationTimingFunction: "ease-out",
  animationFillMode: "both",
} as const;

type Props = { done: number; today?: number; width: number };

export function DayCards({ done, today, width }: Props) {
  return (
    <View style={[styles.row, { paddingTop: width * LIFT, paddingBottom: width * LIFT }]} aria-hidden>
      {CARDS.map((card, index) => {
        const day = index + 1;
        const offset = index - MIDDLE;
        const isToday = day === today;
        const top = offset * offset * ARC * width - (isToday ? LIFT * width : 0);

        return (
          <View key={card.id} style={[{ marginLeft: index === 0 ? 0 : -width * OVERLAP, transform: [{ translateY: top }, { rotate: `${offset * TILT_DEGREES}deg` }] }, isToday && styles.today]}>
            {isToday && day <= done && <TurnedCard card={card} width={width} />}
            {!isToday && day <= done && <Card card={card} width={width} />}
            {isToday && day > done && (
              <View style={[styles.waiting, { borderRadius: width * 0.06 }]}>
                <CardBack width={width} />
              </View>
            )}
            {!isToday && day > done && <ClosedCard width={width} />}
          </View>
        );
      })}
    </View>
  );
}

function TurnedCard({ card, width }: { card: (typeof CARDS)[number]; width: number }) {
  const reduceMotion = useReducedMotion();

  return (
    <>
      <Animated.View style={!reduceMotion && FACE_TURN}>
        <Card card={card} width={width} />
      </Animated.View>
      {!reduceMotion && (
        <Animated.View style={[StyleSheet.absoluteFill, BACK_TURN]}>
          <CardBack width={width} />
        </Animated.View>
      )}
      <Animated.View style={[styles.stamp, { left: (width - STAMP_SIZE) / 2 }, !reduceMotion && STAMP_ENTRANCE]}>
        <Icon name="check" size={20} color={colors.onAction} />
      </Animated.View>
    </>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", justifyContent: "center" },
  today: { zIndex: 1 },
  waiting: { boxShadow: `0 0 0 2.5px ${colors.action}` },
  stamp: { position: "absolute", bottom: -STAMP_SIZE / 2, width: STAMP_SIZE, height: STAMP_SIZE, borderRadius: STAMP_SIZE / 2, borderWidth: 3, borderColor: colors.night, backgroundColor: colors.action, alignItems: "center", justifyContent: "center" },
});
