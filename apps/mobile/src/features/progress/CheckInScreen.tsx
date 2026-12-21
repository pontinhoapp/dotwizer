import { StyleSheet, Text, View } from "react-native";
import Animated, { useReducedMotion } from "react-native-reanimated";
import { useQuery } from "@tanstack/react-query";
import type { ProgressResponse } from "@pontinho/api-contract";
import { checkInDay, DAILY_BONUS, LEVEL_STREAK_DAYS } from "@pontinho/rules";
import { progressQueryOptions } from "@/shared/api/progress";
import { Button } from "@/shared/ui/Button";
import { Icon } from "@/shared/ui/Icon";
import { Screen } from "@/shared/ui/Screen";
import { colors } from "@/shared/theme/colors";
import { fonts } from "@/shared/theme/fonts";
import messages from "@/messages/progress.json";
import { CoinFall } from "./CoinFall";
import { DayCards } from "./DayCards";

const CARD_WIDTH = 68;
const CHECK_ENTRANCE = {
  animationName: { from: { opacity: 0, transform: [{ scale: 0.3 }] }, "60%": { opacity: 1, transform: [{ scale: 1.15 }] }, to: { opacity: 1, transform: [{ scale: 1 }] } },
  animationDuration: "450ms",
  animationDelay: "250ms",
  animationTimingFunction: "ease-out",
  animationFillMode: "both",
} as const;

function nextStepText({ day, progress }: { day: number; progress: ProgressResponse }) {
  const lastDay = day === LEVEL_STREAK_DAYS;
  if (progress.playedToday) {
    return lastDay ? messages.checkInLevelUp.replace("{level}", String(progress.level)) : messages.checkInComplete;
  }
  return lastDay ? messages.checkInPlayToLevelUp : messages.checkInPlay;
}

export function CheckInScreen({ onClose }: { onClose: () => void }) {
  const reduceMotion = useReducedMotion();
  const { data: progress } = useQuery(progressQueryOptions());
  const day = progress && checkInDay(progress);

  return (
    <>
      <Screen glow>
        <View style={styles.center}>
          {day ? (
            <DayCards done={day} today={day} width={CARD_WIDTH} />
          ) : (
            <Animated.View style={[styles.check, !reduceMotion && CHECK_ENTRANCE]}>
              <Icon name="check" size={44} color={colors.onAction} />
            </Animated.View>
          )}
          <View style={styles.summary}>
            <Text style={styles.done}>{messages.checkInDone}</Text>
            {day && (
              <Text accessibilityRole="header" style={styles.title}>
                {messages.checkInDay.replace("{day}", String(day)).replace("{goal}", String(LEVEL_STREAK_DAYS))}
              </Text>
            )}
            <Text style={styles.chips}>{messages.checkInChips.replace("{amount}", String(DAILY_BONUS))}</Text>
          </View>
          {day && <Text style={[styles.next, day === LEVEL_STREAK_DAYS && styles.nextLevel]}>{nextStepText({ day, progress })}</Text>}
        </View>
        <Button title={messages.close} onPress={onClose} />
      </Screen>
      <CoinFall />
    </>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: "center", justifyContent: "center", gap: 36, paddingVertical: 24 },
  check: { width: 88, height: 88, borderRadius: 44, backgroundColor: colors.action, alignItems: "center", justifyContent: "center" },
  summary: { alignItems: "center", gap: 8 },
  done: { color: colors.feltText, fontSize: 15, fontFamily: fonts.semibold },
  title: { color: colors.text, fontSize: 32, textAlign: "center", fontFamily: fonts.display },
  chips: { color: colors.coin, fontSize: 20, fontFamily: fonts.display },
  next: { maxWidth: 260, color: colors.textSoft, fontSize: 16, lineHeight: 23, textAlign: "center", fontFamily: fonts.medium },
  nextLevel: { color: colors.action, fontFamily: fonts.bold },
});
