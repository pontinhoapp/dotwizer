import { StyleSheet, useWindowDimensions, View } from "react-native";
import Animated, { useReducedMotion } from "react-native-reanimated";
import { colors } from "@/shared/theme/colors";

const PIECE_COUNT = 70;
const PIECE_COLORS = [colors.action, colors.gain, colors.brandDot, colors.warningText, colors.text, colors.danger];
const START_Y = -30;

function between(min: number, max: number) {
  return min + Math.random() * (max - min);
}

const PIECES = Array.from({ length: PIECE_COUNT }, (_, index) => ({
  left: between(0, 100),
  width: between(6, 11),
  height: between(10, 18),
  color: PIECE_COLORS[index % PIECE_COLORS.length],
  drift: between(-60, 60),
  turns: between(360, 1080),
  delay: between(0, 1200),
  duration: between(1900, 2800),
}));

export function Confetti() {
  const { height: windowHeight } = useWindowDimensions();
  const reduceMotion = useReducedMotion();

  if (reduceMotion) {
    return null;
  }
  return (
    <View style={styles.layer} aria-hidden>
      {PIECES.map(({ left, width, height, color, drift, turns, delay, duration }, index) => (
        <Animated.View
          key={index}
          style={[
            styles.piece,
            { left: `${left}%`, width, height, backgroundColor: color },
            {
              animationName: {
                from: { transform: [{ translateY: START_Y }, { translateX: 0 }, { rotate: "0deg" }] },
                to: { transform: [{ translateY: windowHeight - START_Y }, { translateX: drift }, { rotate: `${turns}deg` }] },
              },
              animationDuration: `${duration}ms`,
              animationDelay: `${delay}ms`,
              animationTimingFunction: "linear",
              animationFillMode: "both",
            },
          ]}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  layer: { ...StyleSheet.absoluteFill, overflow: "hidden", pointerEvents: "none" },
  piece: { position: "absolute", top: 0, borderRadius: 2 },
});
