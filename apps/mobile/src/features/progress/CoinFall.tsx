import { StyleSheet, useWindowDimensions, View } from "react-native";
import Animated, { useReducedMotion } from "react-native-reanimated";
import { colors } from "@/shared/theme/colors";

const COIN_SIZE = 26;
const FALL_START_MS = 700;
const COINS = Array.from({ length: 24 }, (_, index) => ({
  left: (index * 37) % 95,
  delay: FALL_START_MS + ((index * 53) % 900),
  duration: 1100 + ((index * 71) % 600),
  turns: 360 + ((index * 97) % 720),
}));

export function CoinFall() {
  const { height } = useWindowDimensions();
  const reduceMotion = useReducedMotion();

  if (reduceMotion) {
    return null;
  }
  return (
    <View style={styles.layer} aria-hidden>
      {COINS.map(({ left, delay, duration, turns }) => (
        <Animated.View
          key={left}
          style={[
            styles.coin,
            { left: `${left}%` },
            {
              animationName: { from: { transform: [{ translateY: 0 }, { rotateY: "0deg" }] }, to: { transform: [{ translateY: height + COIN_SIZE }, { rotateY: `${turns}deg` }] } },
              animationDuration: `${duration}ms`,
              animationDelay: `${delay}ms`,
              animationTimingFunction: "ease-in",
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
  coin: { position: "absolute", top: -COIN_SIZE, width: COIN_SIZE, height: COIN_SIZE, borderRadius: COIN_SIZE / 2, borderWidth: 4, borderColor: colors.coinEdge, backgroundColor: colors.coin },
});
