import type { ReactNode } from "react";
import { ActivityIndicator, StyleSheet, Text, View } from "react-native";
import { useQuery } from "@tanstack/react-query";
import type { ProgressResponse, RankingPlayer } from "@pontinho/api-contract";
import { ACTIVITY_POINTS, LEVEL_STREAK_DAYS } from "@pontinho/rules";
import { progressQueryOptions, rankingQueryOptions } from "@/shared/api/progress";
import { formatChips } from "@/shared/format/numbers";
import { goBackOrHome } from "@/shared/navigation/goBackOrHome";
import { CARD_RATIO } from "@/shared/cards/Card";
import { Avatar } from "@/shared/ui/Avatar";
import { Icon } from "@/shared/ui/Icon";
import { Notice } from "@/shared/ui/Notice";
import { Screen } from "@/shared/ui/Screen";
import { ScreenHeader } from "@/shared/ui/ScreenHeader";
import { colors } from "@/shared/theme/colors";
import { fonts } from "@/shared/theme/fonts";
import lobby from "@/messages/lobby.json";
import messages from "@/messages/progress.json";
import { ClosedCard } from "./ClosedCard";
import { DayCards } from "./DayCards";

const LEVELS_PER_ROW = 5;
const MIN_LEVELS_SHOWN = 10;
const MAX_LEVELS_SHOWN = 15;
const DAY_CARD_WIDTH = 56;
const LEVEL_CARD_WIDTH = 44;
const EARNINGS = [
  { label: messages.earnCheckIn, points: ACTIVITY_POINTS.dailyBonus },
  { label: messages.earnMatch, points: ACTIVITY_POINTS.match },
  { label: messages.earnWin, points: ACTIVITY_POINTS.win },
];

function levelsShown(current: number) {
  const length = Math.max(MIN_LEVELS_SHOWN, Math.ceil((current + 1) / LEVELS_PER_ROW) * LEVELS_PER_ROW);
  return Array.from({ length }, (_, index) => index + 1).slice(-MAX_LEVELS_SHOWN);
}

function todayText({ checkedIn, playedToday }: { checkedIn: boolean; playedToday: boolean }) {
  if (checkedIn && playedToday) {
    return messages.dayComplete;
  }
  if (checkedIn) {
    return messages.missingMatch;
  }
  return playedToday ? messages.missingBonus : messages.missingBoth;
}

export function LevelScreen({ checkedIn }: { checkedIn?: boolean }) {
  const progress = useQuery(progressQueryOptions());
  const ranking = useQuery(rankingQueryOptions());

  return (
    <Screen>
      <ScreenHeader title={messages.title} backLabel={lobby.back} onBack={goBackOrHome} />
      {progress.isError && <Notice text={messages.loadFailed} tone="danger" onRetry={() => progress.refetch()} />}
      {progress.isPending && <ActivityIndicator color={colors.action} />}
      {progress.data && (
        <>
          <CurrentLevel progress={progress.data} checkedIn={checkedIn} />
          <Section title={messages.levels}>
            <Text style={styles.hint}>{messages.levelsHint.replace("{goal}", String(LEVEL_STREAK_DAYS))}</Text>
            <View style={styles.levels}>
              {levelsShown(progress.data.level).map((level) => (
                <LevelBadge key={level} level={level} current={progress.data.level} />
              ))}
            </View>
          </Section>
        </>
      )}
      <Section title={messages.ranking}>
        {ranking.isError && <Notice text={messages.rankingFailed} tone="danger" onRetry={() => ranking.refetch()} />}
        {ranking.isPending && <ActivityIndicator color={colors.action} />}
        {ranking.data && (
          <View style={styles.box}>
            {ranking.data.players.map((player, index) => (
              <RankingRow key={index} player={player} />
            ))}
          </View>
        )}
      </Section>
      <Section title={messages.earn}>
        <View style={styles.box}>
          {EARNINGS.map(({ label, points }) => (
            <View key={label} style={styles.earning}>
              <Text style={styles.name}>{label}</Text>
              <Text style={styles.earnPoints}>{messages.earnPoints.replace("{points}", String(points))}</Text>
            </View>
          ))}
        </View>
      </Section>
    </Screen>
  );
}

function CurrentLevel({ progress, checkedIn }: { progress: ProgressResponse; checkedIn?: boolean }) {
  const days = progress.streakDays % LEVEL_STREAK_DAYS;
  const dayPending = checkedIn !== undefined && !(checkedIn && progress.playedToday);

  return (
    <View style={styles.card}>
      <View style={styles.cardHeader}>
        <Text style={styles.level}>{messages.level.replace("{level}", String(progress.level))}</Text>
        <Text style={styles.points}>{messages.points.replace("{points}", formatChips(progress.points))}</Text>
      </View>
      <DayCards done={days} today={dayPending ? days + 1 : undefined} width={DAY_CARD_WIDTH} />
      <Text style={styles.streak}>{messages.streak.replace("{days}", String(days)).replace("{goal}", String(LEVEL_STREAK_DAYS))}</Text>
      {checkedIn !== undefined && <Text style={styles.today}>{todayText({ checkedIn, playedToday: progress.playedToday })}</Text>}
    </View>
  );
}

function levelLabel({ level, current }: { level: number; current: number }) {
  if (level === current) {
    return messages.levelCurrent;
  }
  return level < current ? messages.levelDone : messages.levelLocked;
}

function LevelBadge({ level, current }: { level: number; current: number }) {
  const isCurrent = level === current;

  return (
    <View accessible accessibilityLabel={levelLabel({ level, current }).replace("{level}", String(level))} style={styles.levelItem}>
      {level <= current ? (
        <View style={[styles.levelCard, isCurrent && styles.levelCurrent]}>
          <Text style={[styles.levelNumber, isCurrent && styles.levelNumberCurrent]}>{level}</Text>
        </View>
      ) : (
        <ClosedCard width={LEVEL_CARD_WIDTH} />
      )}
      <LevelCaption level={level} current={current} />
    </View>
  );
}

function LevelCaption({ level, current }: { level: number; current: number }) {
  if (level < current) {
    return <Icon name="check" size={16} color={colors.action} />;
  }
  return <Text style={[styles.levelCaption, level === current && styles.levelCaptionCurrent]}>{level === current ? messages.you : level}</Text>;
}

function RankingRow({ player }: { player: RankingPlayer }) {
  return (
    <View style={[styles.player, player.isMe && styles.playerMe]}>
      <Text style={[styles.position, player.position <= 3 && styles.podium]}>{messages.position.replace("{position}", formatChips(player.position))}</Text>
      <Avatar name={player.nickname} size={36} photoUrl={player.photoUrl} />
      <Text style={styles.name} numberOfLines={1}>
        {player.isMe ? `${player.nickname} · ${messages.you}` : player.nickname}
      </Text>
      <Text style={styles.playerPoints}>{formatChips(player.points)}</Text>
    </View>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <View style={styles.section}>
      <Text accessibilityRole="header" style={styles.sectionTitle}>
        {title}
      </Text>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { padding: 20, gap: 12, borderRadius: 24, backgroundColor: colors.feltNight, backgroundImage: colors.feltCard },
  cardHeader: { flexDirection: "row", alignItems: "baseline", justifyContent: "space-between", gap: 12 },
  level: { color: colors.onSelected, fontSize: 28, fontFamily: fonts.display },
  points: { color: colors.feltText, fontSize: 15, fontFamily: fonts.semibold },
  streak: { color: colors.feltSoft, fontSize: 13.5, fontFamily: fonts.regular },
  today: { color: colors.onSelected, fontSize: 14, fontFamily: fonts.semibold },
  section: { gap: 10, marginTop: 8 },
  sectionTitle: { color: colors.text, fontSize: 17, fontFamily: fonts.display },
  hint: { color: colors.muted, fontSize: 13.5, lineHeight: 19, fontFamily: fonts.regular },
  levels: { flexDirection: "row", flexWrap: "wrap", rowGap: 14 },
  levelItem: { width: `${100 / LEVELS_PER_ROW}%`, alignItems: "center", gap: 6 },
  levelCard: { width: LEVEL_CARD_WIDTH, height: LEVEL_CARD_WIDTH * CARD_RATIO, borderRadius: 7, borderWidth: 1.5, borderColor: colors.action, backgroundColor: colors.surface, alignItems: "center", justifyContent: "center" },
  levelCurrent: { backgroundColor: colors.action },
  levelNumber: { color: colors.action, fontSize: 16, fontFamily: fonts.display },
  levelNumberCurrent: { color: colors.onAction },
  levelCaption: { color: colors.muted, fontSize: 12, fontFamily: fonts.medium },
  levelCaptionCurrent: { color: colors.action, fontFamily: fonts.bold },
  box: { borderRadius: 20, borderWidth: 1, borderColor: colors.line, backgroundColor: colors.surface, overflow: "hidden" },
  player: { minHeight: 56, paddingHorizontal: 14, flexDirection: "row", alignItems: "center", gap: 12 },
  playerMe: { backgroundColor: colors.successSurface },
  position: { minWidth: 34, color: colors.muted, fontSize: 15, fontFamily: fonts.display },
  podium: { color: colors.coin },
  name: { flex: 1, minWidth: 0, color: colors.text, fontSize: 15, fontFamily: fonts.semibold },
  playerPoints: { color: colors.text, fontSize: 15, fontFamily: fonts.semibold, fontVariant: ["tabular-nums"] },
  earning: { minHeight: 48, paddingHorizontal: 14, flexDirection: "row", alignItems: "center", gap: 12 },
  earnPoints: { color: colors.action, fontSize: 15, fontFamily: fonts.bold },
});
