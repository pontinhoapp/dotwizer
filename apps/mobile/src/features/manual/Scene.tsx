import { useEffect, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useReducedMotion } from "react-native-reanimated";
import { colors } from "@/shared/theme/colors";
import { fonts } from "@/shared/theme/fonts";
import manual from "@/messages/manual.json";
import { CardTable } from "./CardTable";
import { ScoreTable } from "./ScoreTable";
import type { Frame } from "./steps";

const FRAME_MS = 3200;

export function Scene({ frames }: { frames: Frame[] }) {
  const [index, setIndex] = useState(0);
  const reduceMotion = useReducedMotion();
  const frame = frames[index];
  const isLast = index === frames.length - 1;

  useEffect(() => {
    if (isLast || reduceMotion) {
      return;
    }
    const timer = setTimeout(() => setIndex(index + 1), FRAME_MS);
    return () => clearTimeout(timer);
  }, [index, isLast, reduceMotion]);

  return (
    <View style={styles.scene}>
      <View accessible accessibilityRole="image" accessibilityLabel={frames.map(({ caption }) => caption).join(" ")} style={styles.scene}>
        <CardTable frames={frames} frame={frame} />
        {frame.scoreboard && <ScoreTable {...frame.scoreboard} />}
        <Text style={styles.caption}>{frame.caption}</Text>
      </View>
      <Pressable onPress={() => setIndex(isLast ? 0 : index + 1)} accessibilityRole="button" style={styles.control}>
        <Text style={styles.controlText}>{isLast ? manual.replay : manual.nextScene}</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  scene: { gap: 8 },
  caption: { minHeight: 44, color: colors.text, fontSize: 15, lineHeight: 22, fontFamily: fonts.semibold, textAlign: "center" },
  control: { alignSelf: "center", minHeight: 40, justifyContent: "center", paddingHorizontal: 16 },
  controlText: { color: colors.action, fontSize: 14, fontFamily: fonts.semibold },
});
