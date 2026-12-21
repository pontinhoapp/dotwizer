import { StyleSheet, Text, View } from "react-native";
import Animated, { useReducedMotion } from "react-native-reanimated";
import { formatChips } from "@/shared/format/numbers";
import { colors } from "@/shared/theme/colors";
import { fonts } from "@/shared/theme/fonts";
import manual from "@/messages/manual.json";
import type { Scoreboard } from "./steps";

const GROW = { transitionProperty: "width", transitionDuration: "600ms", transitionTimingFunction: "ease-out" } as const;

export function ScoreTable({ unit, max, limit, rows }: Scoreboard) {
  const reduceMotion = useReducedMotion();

  return (
    <View style={styles.board}>
      {limit !== undefined && <Text style={styles.limit}>{manual.limit.replace("{points}", String(limit))}</Text>}
      {rows.map(({ name, value }) => {
        const over = limit !== undefined && value > limit;
        return (
          <View key={name} style={styles.row}>
            <View style={styles.names}>
              <Text style={styles.name}>{name}</Text>
              <Text style={[styles.value, over && styles.overText]}>{unit.replace(/\{\w+\}/, formatChips(value))}</Text>
            </View>
            <View style={styles.track}>
              <Animated.View style={[styles.bar, { width: `${(value / max) * 100}%` }, over && styles.over, !reduceMotion && GROW]} />
              {limit !== undefined && <View style={[styles.limitMark, { left: `${(limit / max) * 100}%` }]} />}
            </View>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  board: { gap: 12, padding: 14, borderRadius: 20, borderWidth: 1, borderColor: colors.line, backgroundColor: colors.surface },
  limit: { color: colors.muted, fontSize: 12, fontFamily: fonts.semibold, textAlign: "right" },
  row: { gap: 6 },
  names: { flexDirection: "row", justifyContent: "space-between" },
  name: { color: colors.textSoft, fontSize: 14, fontFamily: fonts.semibold },
  value: { color: colors.text, fontSize: 14, fontFamily: fonts.bold },
  overText: { color: colors.loss },
  track: { height: 10, borderRadius: 5, backgroundColor: colors.option },
  bar: { height: 10, borderRadius: 5, backgroundColor: colors.gain },
  over: { backgroundColor: colors.loss },
  limitMark: { position: "absolute", top: -3, width: 2, height: 16, backgroundColor: colors.text },
});
