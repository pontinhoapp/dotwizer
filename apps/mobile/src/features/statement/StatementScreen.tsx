import { useState } from "react";
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from "react-native";
import { useInfiniteQuery } from "@tanstack/react-query";
import type { StatementDay, StatementItem } from "@pontinho/api-contract";
import { brasiliaDay } from "@pontinho/rules";
import { statementQueryOptions } from "@/shared/api/statement";
import { formatSignedChips } from "@/shared/format/numbers";
import { tableTitle } from "@/shared/format/tableTitle";
import { goBackOrHome } from "@/shared/navigation/goBackOrHome";
import { Button } from "@/shared/ui/Button";
import { Icon, type IconName } from "@/shared/ui/Icon";
import { Notice } from "@/shared/ui/Notice";
import { Screen } from "@/shared/ui/Screen";
import { ScreenHeader } from "@/shared/ui/ScreenHeader";
import { colors } from "@/shared/theme/colors";
import { fonts } from "@/shared/theme/fonts";
import lobby from "@/messages/lobby.json";
import messages from "@/messages/statement.json";

const DAY_MS = 24 * 60 * 60 * 1000;
const dayFormat = new Intl.DateTimeFormat("pt-BR", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
const timeFormat = new Intl.DateTimeFormat("pt-BR", { hour: "2-digit", minute: "2-digit" });

type MatchItem = Extract<StatementItem, { kind: "match" }>;

function dayTitle(day: string) {
  const now = Date.now();
  if (day === brasiliaDay(new Date(now))) {
    return messages.today;
  }
  if (day === brasiliaDay(new Date(now - DAY_MS))) {
    return messages.yesterday;
  }
  return dayFormat.format(new Date(day));
}

function timeOf(createdAt: string) {
  return timeFormat.format(new Date(createdAt));
}

export function StatementScreen() {
  const { data, isPending, isError, refetch, hasNextPage, isFetchingNextPage, fetchNextPage } = useInfiniteQuery(statementQueryOptions());
  const days = data?.pages.flatMap((page) => page.days) ?? [];

  return (
    <Screen>
      <ScreenHeader title={messages.title} backLabel={lobby.back} onBack={goBackOrHome} />
      {isPending && <ActivityIndicator color={colors.action} />}
      {isError && <Notice text={messages.loadFailed} tone="danger" onRetry={() => refetch()} />}
      {data && days.length === 0 && (
        <View style={styles.empty}>
          <Text style={styles.emptyTitle}>{messages.empty}</Text>
          <Text style={styles.detail}>{messages.emptyHint}</Text>
        </View>
      )}
      {days.map((day) => (
        <DaySection key={day.day} day={day} />
      ))}
      {hasNextPage && <Button title={isFetchingNextPage ? messages.loading : messages.more} onPress={() => fetchNextPage()} variant="secondary" loading={isFetchingNextPage} />}
    </Screen>
  );
}

function DaySection({ day }: { day: StatementDay }) {
  return (
    <View style={styles.section}>
      <View style={styles.dayHeader}>
        <Text accessibilityRole="header" style={styles.dayTitle}>
          {dayTitle(day.day)}
        </Text>
        <Amount value={day.amount} />
      </View>
      <View style={styles.list}>
        {day.items.map((item, index) => (
          <View key={item.kind === "match" ? item.matchId : `${item.kind}-${item.createdAt}`} style={index > 0 && styles.divided}>
            {item.kind === "match" ? (
              <MatchRow item={item} />
            ) : (
              <Row icon={item.kind === "dailyBonus" ? "gift" : "chip"} title={messages[item.kind]} detail={timeOf(item.createdAt)} amount={item.amount} />
            )}
          </View>
        ))}
      </View>
    </View>
  );
}

function MatchRow({ item }: { item: MatchItem }) {
  const [open, setOpen] = useState(false);
  const rounds = item.rounds.length === 1 ? messages.oneRound : messages.rounds.replace("{count}", String(item.rounds.length));
  const detail = `${timeOf(item.createdAt)} · ${messages.matchDetail.replace("{table}", tableTitle(item.table)).replace("{rounds}", rounds)}`;

  return (
    <>
      <Pressable onPress={() => setOpen(!open)} accessibilityRole="button" accessibilityState={{ expanded: open }} style={({ pressed }) => pressed && styles.pressed}>
        <Row icon={item.pot > 0 || item.winBonus > 0 ? "trophy" : "cards"} title={messages.match.replace("{number}", String(item.number))} detail={detail} amount={item.amount} />
      </Pressable>
      {open && (
        <View style={styles.rounds}>
          {item.ante !== 0 && <RoundLine label={item.ante < 0 ? messages.ante : messages.anteRefund} amount={item.ante} />}
          {item.rounds.map(({ number, amount }) => (
            <RoundLine key={number} label={messages.round.replace("{number}", String(number))} amount={amount} />
          ))}
          {item.pot > 0 && <RoundLine label={messages.pot} amount={item.pot} />}
          {item.winBonus > 0 && <RoundLine label={messages.winBonus} amount={item.winBonus} />}
        </View>
      )}
    </>
  );
}

function Row({ icon, title, detail, amount }: { icon: IconName; title: string; detail: string; amount: number }) {
  return (
    <View style={styles.row}>
      <Icon name={icon} size={20} color={colors.optionText} />
      <View style={styles.text}>
        <Text style={styles.title}>{title}</Text>
        <Text style={styles.detail}>{detail}</Text>
      </View>
      <Amount value={amount} />
    </View>
  );
}

function RoundLine({ label, amount }: { label: string; amount: number }) {
  return (
    <View style={styles.roundLine}>
      <Text style={styles.roundLabel}>{label}</Text>
      <Amount value={amount} />
    </View>
  );
}

function Amount({ value }: { value: number }) {
  return <Text style={[styles.amount, value > 0 && styles.gain, value < 0 && styles.loss]}>{formatSignedChips(value)}</Text>;
}

const styles = StyleSheet.create({
  section: { gap: 8, marginTop: 4 },
  dayHeader: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 12, paddingHorizontal: 4 },
  dayTitle: { color: colors.text, fontSize: 17, fontFamily: fonts.display },
  list: { borderRadius: 20, borderWidth: 1, borderColor: colors.line, backgroundColor: colors.surface, overflow: "hidden" },
  divided: { borderTopWidth: 1, borderTopColor: colors.divider },
  pressed: { opacity: 0.85 },
  row: { minHeight: 62, paddingVertical: 10, paddingHorizontal: 16, flexDirection: "row", alignItems: "center", gap: 14 },
  text: { flex: 1, minWidth: 0, gap: 2 },
  title: { color: colors.text, fontSize: 15, fontFamily: fonts.semibold },
  detail: { color: colors.muted, fontSize: 13, lineHeight: 18, fontFamily: fonts.regular },
  amount: { color: colors.muted, fontSize: 15, fontFamily: fonts.semibold, fontVariant: ["tabular-nums"] },
  gain: { color: colors.gain },
  loss: { color: colors.loss },
  rounds: { paddingLeft: 50, paddingRight: 16, paddingBottom: 12, gap: 6 },
  roundLine: { minHeight: 26, flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 12 },
  roundLabel: { color: colors.textSoft, fontSize: 14, fontFamily: fonts.regular },
  empty: { flex: 1, justifyContent: "center", gap: 10 },
  emptyTitle: { color: colors.text, fontSize: 20, lineHeight: 28, fontFamily: fonts.display },
});
