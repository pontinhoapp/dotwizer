import { useEffect } from "react";
import { StyleSheet, Text, View } from "react-native";
import { colors } from "@/shared/theme/colors";
import { fonts } from "@/shared/theme/fonts";
import { CardTable } from "./CardTable";
import { ScoreTable } from "./ScoreTable";
import type { Frame } from "./steps";

const FRAME_MS = 3200;

type Props = { frames: Frame[]; index: number; onAdvance: (index: number) => void };

export function Scene({ frames, index, onAdvance }: Props) {
  const frame = frames[index];
  const isLast = index === frames.length - 1;

  useEffect(() => {
    if (isLast) {
      return;
    }
    const timer = setTimeout(() => onAdvance(index + 1), FRAME_MS);
    return () => clearTimeout(timer);
  }, [index, isLast, onAdvance]);

  return (
    <View accessible accessibilityRole="image" accessibilityLabel={frames.map(({ caption }) => caption).join(" ")} style={styles.scene}>
      <CardTable frames={frames} frame={frame} />
      {frame.scoreboard && <ScoreTable {...frame.scoreboard} />}
      <Text style={styles.caption}>{frame.caption}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  scene: { gap: 8 },
  caption: { minHeight: 44, color: colors.text, fontSize: 15, lineHeight: 22, fontFamily: fonts.semibold, textAlign: "center" },
});
