import { ActivityIndicator, StyleSheet, Text, View } from "react-native";
import { useQuery } from "@tanstack/react-query";
import type { PlayedMatch, StatsResponse } from "@pontinho/api-contract";
import { statsQueryOptions } from "@/shared/api/stats";
import { formatChips, formatSignedChips } from "@/shared/format/numbers";
import { goBackOrHome } from "@/shared/navigation/goBackOrHome";
import { Button } from "@/shared/ui/Button";
import { Icon } from "@/shared/ui/Icon";
import { Notice } from "@/shared/ui/Notice";
import { Screen } from "@/shared/ui/Screen";
import { ScreenHeader } from "@/shared/ui/ScreenHeader";
import { colors } from "@/shared/theme/colors";
import { fonts } from "@/shared/theme/fonts";
import home from "@/messages/home.json";
import lobby from "@/messages/lobby.json";
import messages from "@/messages/stats.json";

const percentFormat = new Intl.NumberFormat("pt-BR", { style: "percent", maximumFractionDigits: 0 });
const dateFormat = new Intl.DateTimeFormat("pt-BR", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" });

export function StatsScreen({ onPlay }: { onPlay: () => void }) {
  const { data: stats, isPending, isError, refetch } = useQuery(statsQueryOptions());

  return (
    <Screen>
      <ScreenHeader title={home.stats} backLabel={lobby.back} onBack={goBackOrHome} />
      {isPending && <ActivityIndicator color={colors.action} />}
      {isError && <Notice text={messages.loadFailed} tone="danger" onRetry={() => refetch()} />}
      {stats && stats.matches === 0 && (
        <View style={styles.empty}>
          <Text style={styles.emptyTitle}>{messages.empty}</Text>
          <Text style={styles.hint}>{messages.emptyHint}</Text>
          <Button title={messages.play} onPress={onPlay} />
        </View>
      )}
      {stats && stats.matches > 0 && <Performance stats={stats} />}
    </Screen>
  );
}

function Performance({ stats }: { stats: StatsResponse }) {
  return (
    <>
      <View style={styles.highlight}>
        <Text style={styles.highlightLabel}>{messages.winRate}</Text>
        <Text style={styles.highlightValue}>{percentFormat.format(stats.wins / stats.matches)}</Text>
        <View style={styles.bar} aria-hidden>
          <View style={[styles.barFill, { width: `${(stats.wins / stats.matches) * 100}%` }]} />
        </View>
      </View>
      <View style={styles.row}>
        <NumberBox label={messages.matches} value={stats.matches} />
        <NumberBox label={messages.wins} value={stats.wins} />
      </View>
      <View style={styles.row}>
        <NumberBox label={messages.winStreak} value={stats.winStreak} />
        <NumberBox label={messages.bestWinStreak} value={stats.bestWinStreak} />
      </View>
      <Text style={styles.hint}>{messages.scope}</Text>
      <Text accessibilityRole="header" style={styles.sectionTitle}>
        {messages.recent}
      </Text>
      <View style={styles.list}>
        {stats.recentMatches.map((match, index) => (
          <MatchRow key={match.matchId} match={match} divided={index > 0} />
        ))}
      </View>
    </>
  );
}

function NumberBox({ label, value }: { label: string; value: number }) {
  return (
    <View style={styles.number}>
      <Text style={styles.hint}>{label}</Text>
      <Text style={styles.numberValue}>{formatChips(value)}</Text>
    </View>
  );
}

function MatchRow({ match, divided }: { match: PlayedMatch; divided: boolean }) {
  return (
    <View style={[styles.match, divided && styles.divided]}>
      <Icon name={match.won ? "trophy" : "minus"} size={20} color={match.won ? colors.action : colors.faint} />
      <View style={styles.matchText}>
        <Text style={styles.matchTitle}>{match.won ? messages.won : messages.lost}</Text>
        <Text style={styles.hint}>
          {messages[match.mode]} · {dateFormat.format(new Date(match.finishedAt))}
        </Text>
      </View>
      <Text style={[styles.result, match.result > 0 && styles.gain, match.result < 0 && styles.loss]}>{messages.chips.replace("{chips}", formatSignedChips(match.result))}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  highlight: { padding: 20, gap: 8, borderRadius: 24, backgroundColor: colors.feltNight, backgroundImage: colors.feltCard },
  highlightLabel: { color: colors.feltText, fontSize: 14, fontFamily: fonts.semibold },
  highlightValue: { color: colors.onSelected, fontSize: 40, fontFamily: fonts.display },
  bar: { height: 8, borderRadius: 4, overflow: "hidden", backgroundColor: "rgba(10, 13, 12, 0.55)" },
  barFill: { height: 8, borderRadius: 4, backgroundColor: colors.action },
  row: { flexDirection: "row", gap: 12 },
  number: { flex: 1, minWidth: 0, padding: 16, gap: 4, borderRadius: 18, borderWidth: 1, borderColor: colors.line, backgroundColor: colors.surface },
  numberValue: { color: colors.text, fontSize: 24, fontFamily: fonts.display },
  hint: { color: colors.muted, fontSize: 13, lineHeight: 18, fontFamily: fonts.regular },
  sectionTitle: { marginTop: 8, color: colors.text, fontSize: 17, fontFamily: fonts.display },
  list: { borderRadius: 20, borderWidth: 1, borderColor: colors.line, backgroundColor: colors.surface },
  match: { minHeight: 62, paddingVertical: 10, paddingHorizontal: 16, flexDirection: "row", alignItems: "center", gap: 14 },
  divided: { borderTopWidth: 1, borderTopColor: colors.divider },
  matchText: { flex: 1, minWidth: 0, gap: 2 },
  matchTitle: { color: colors.text, fontSize: 15, fontFamily: fonts.semibold },
  result: { color: colors.muted, fontSize: 14, fontFamily: fonts.semibold, fontVariant: ["tabular-nums"] },
  gain: { color: colors.gain },
  loss: { color: colors.loss },
  empty: { flex: 1, justifyContent: "center", gap: 12 },
  emptyTitle: { color: colors.text, fontSize: 20, lineHeight: 28, fontFamily: fonts.display },
});
