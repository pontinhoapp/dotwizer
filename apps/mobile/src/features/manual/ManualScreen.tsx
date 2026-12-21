import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { router } from "expo-router";
import { CardStyleContext } from "@/shared/cards/Card";
import { useCardStyle } from "@/shared/cards/useCardStyle";
import { goBackOrHome } from "@/shared/navigation/goBackOrHome";
import { colors } from "@/shared/theme/colors";
import { fonts } from "@/shared/theme/fonts";
import { Button } from "@/shared/ui/Button";
import { CardTrio } from "@/shared/ui/CardTrio";
import { Confetti } from "@/shared/ui/Confetti";
import { Screen } from "@/shared/ui/Screen";
import { ScreenHeader } from "@/shared/ui/ScreenHeader";
import manual from "@/messages/manual.json";
import { QuestionCard } from "./QuestionCard";
import { Scene } from "./Scene";
import { STEPS } from "./steps";

export function ManualScreen() {
  const [index, setIndex] = useState(0);
  const [replays, setReplays] = useState(0);
  const { cardStyle } = useCardStyle();
  const finished = index === STEPS.length;

  return (
    <CardStyleContext value={cardStyle}>
      <Screen key={`${index}-${replays}`}>
        <ScreenHeader title={manual.title} backLabel={manual.exit} onBack={goBackOrHome} />
        {finished ? <ManualEnd onRestart={() => setIndex(0)} /> : <ManualStep index={index} onGoTo={setIndex} onReplay={() => setReplays(replays + 1)} />}
      </Screen>
      {finished && <Confetti />}
    </CardStyleContext>
  );
}

type NavigationProps = { index: number; onGoTo: (index: number) => void };

function ManualStep({ index, onGoTo, onReplay }: NavigationProps & { onReplay: () => void }) {
  const { title, text, frames, question } = STEPS[index];
  const [frameIndex, setFrameIndex] = useState(0);
  const sceneEnded = frameIndex === frames.length - 1;

  return (
    <>
      <Progress index={index} onGoTo={onGoTo} />
      <Text accessibilityRole="header" style={styles.title}>
        {title}
      </Text>
      <Text style={styles.text}>{text}</Text>
      <Scene frames={frames} index={frameIndex} onAdvance={setFrameIndex} />
      {question && <QuestionCard {...question} />}
      <View style={styles.replaySpace}>
        {sceneEnded && (
          <Pressable onPress={onReplay} accessibilityRole="button" style={styles.replay}>
            <Text style={styles.replayText}>{manual.replay}</Text>
          </Pressable>
        )}
      </View>
      <View style={styles.navigation}>
        {index > 0 && (
          <View style={styles.navigationButton}>
            <Button title={manual.previous} variant="secondary" onPress={() => onGoTo(index - 1)} />
          </View>
        )}
        <View style={styles.navigationButton}>
          <Button title={index === STEPS.length - 1 ? manual.finish : manual.next} onPress={() => onGoTo(index + 1)} />
        </View>
      </View>
    </>
  );
}

function Progress({ index, onGoTo }: NavigationProps) {
  return (
    <View>
      <Text style={styles.progressText}>{manual.progress.replace("{step}", String(index + 1)).replace("{total}", String(STEPS.length))}</Text>
      <View style={styles.progress}>
        {STEPS.map(({ title }, position) => (
          <Pressable
            key={title}
            onPress={() => onGoTo(position)}
            accessibilityRole="button"
            accessibilityLabel={manual.goToStep.replace("{step}", String(position + 1)).replace("{title}", title)}
            accessibilityState={{ selected: position === index }}
            style={styles.segment}
          >
            <View style={[styles.segmentBar, position <= index && styles.segmentDone]} />
          </Pressable>
        ))}
      </View>
    </View>
  );
}

function ManualEnd({ onRestart }: { onRestart: () => void }) {
  return (
    <View style={styles.end}>
      <CardTrio width={80} />
      <Text accessibilityRole="header" style={styles.title}>
        {manual.end.title}
      </Text>
      <Text style={[styles.text, styles.endText]}>{manual.end.text}</Text>
      <View style={styles.endActions}>
        <Button title={manual.end.train} onPress={() => router.replace("/training")} />
        <Button title={manual.end.restart} variant="secondary" onPress={onRestart} />
        <Button title={manual.end.home} variant="plain" onPress={goBackOrHome} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  title: { color: colors.text, fontSize: 22, fontFamily: fonts.display },
  text: { color: colors.textSoft, fontSize: 15, lineHeight: 22, fontFamily: fonts.regular },
  replaySpace: { minHeight: 44, marginTop: "auto" },
  replay: { alignSelf: "center", minHeight: 44, justifyContent: "center", paddingHorizontal: 16 },
  replayText: { color: colors.action, fontSize: 14, fontFamily: fonts.semibold },
  navigation: { flexDirection: "row", gap: 10 },
  navigationButton: { flex: 1 },
  progressText: { color: colors.muted, fontSize: 13, fontFamily: fonts.semibold },
  progress: { flexDirection: "row", marginHorizontal: -2 },
  segment: { flex: 1, height: 32, paddingHorizontal: 2, justifyContent: "center" },
  segmentBar: { height: 5, borderRadius: 3, backgroundColor: colors.lineStrong },
  segmentDone: { backgroundColor: colors.action },
  end: { flex: 1, alignItems: "center", justifyContent: "center", gap: 16 },
  endText: { textAlign: "center" },
  endActions: { alignSelf: "stretch", gap: 10 },
});
