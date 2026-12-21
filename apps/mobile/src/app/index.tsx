import { Pressable, StyleSheet, Text, View } from "react-native";
import { useQuery } from "@tanstack/react-query";
import { Redirect, router, useFocusEffect } from "expo-router";
import { useMatch } from "@/features/match/MatchProvider";
import { useSeat } from "@/features/match/useSeat";
import { ProgressCard } from "@/features/progress/ProgressCard";
import { ChipBalance } from "@/features/wallet/BalanceCard";
import { DailyBonus } from "@/features/wallet/DailyBonus";
import { useDailyBonus } from "@/features/wallet/useDailyBonus";
import { useWallet } from "@/features/wallet/useWallet";
import { profileQueryOptions } from "@/shared/api/profile";
import { Avatar } from "@/shared/ui/Avatar";
import { Button } from "@/shared/ui/Button";
import { Icon, type IconName } from "@/shared/ui/Icon";
import { Logo } from "@/shared/ui/Logo";
import { Notice } from "@/shared/ui/Notice";
import { Screen } from "@/shared/ui/Screen";
import { colors } from "@/shared/theme/colors";
import { fonts } from "@/shared/theme/fonts";
import home from "@/messages/home.json";
import lobby from "@/messages/lobby.json";

export default function Menu() {
  const { error: matchError, openMatch, connecting, resume, checkSeat } = useMatch();
  const { inMatch, seat } = useSeat();
  const wallet = useWallet();
  const { data: profile } = useQuery(profileQueryOptions());
  const dailyBonus = useDailyBonus({ onClaimed: () => router.push("/check-in") });
  const error = matchError || dailyBonus.error;

  useFocusEffect(checkSeat);

  if (inMatch) {
    return <Redirect href="/match" />;
  }
  if (seat) {
    return <Redirect href="/lobby" />;
  }

  return (
    <Screen>
      <View style={styles.header}>
        <View>
          <Logo size={22} />
          <Text style={styles.officialName}>{home.officialName}</Text>
        </View>
        <Pressable onPress={() => router.push("/profile")} accessibilityRole="button" accessibilityLabel={home.profile} style={({ pressed }) => [styles.player, pressed && styles.pressed]}>
          <ChipBalance balance={wallet.balance} compact />
          <Avatar name={profile?.nickname ?? ""} size={44} photoUrl={profile?.photoUrl} />
        </Pressable>
      </View>
      {wallet.error !== "" && <Notice text={wallet.error} tone="danger" onRetry={wallet.retry} />}
      {error !== "" && <Notice text={error} tone="danger" />}
      {openMatch && (
        <View accessibilityRole="alert" style={styles.openMatch}>
          <Text style={styles.openMatchTitle}>{lobby.openMatch}</Text>
          <Text style={styles.hint}>{home.openMatchHint}</Text>
          <Button title={connecting ? lobby.connecting : lobby.resumeMatch} onPress={resume} loading={connecting} />
        </View>
      )}
      <ProgressCard onPress={() => router.push("/level")} />
      {wallet.dailyBonusAvailable && <DailyBonus pending={dailyBonus.pending} onClaim={dailyBonus.claim} />}
      <Pressable onPress={() => router.push("/lobby")} accessibilityRole="button" style={({ pressed }) => [styles.online, pressed && styles.pressed]}>
        <View style={styles.onlineText}>
          <Text style={styles.onlineTitle}>{home.play}</Text>
          <Text style={styles.hint}>{home.playOnlineHint}</Text>
        </View>
        <View style={styles.onlineArrow}>
          <Icon name="forward" size={26} color={colors.onAction} />
        </View>
      </Pressable>
      <Pressable onPress={() => router.push("/training")} accessibilityRole="button" style={({ pressed }) => [styles.practice, pressed && styles.pressed]}>
        <View style={styles.practiceIcon}>
          <Icon name="bot" size={24} color={colors.text} />
        </View>
        <View style={styles.practiceText}>
          <Text style={styles.practiceTitle}>{home.train}</Text>
          <Text style={styles.hint}>{home.trainHint}</Text>
        </View>
        <Icon name="chevron" size={18} color={colors.faint} />
      </Pressable>
      <View accessibilityRole="menu" style={styles.list}>
        <ListRow icon="payments" title={home.payments} hint={home.paymentsHint} onPress={() => router.push("/payments")} />
      </View>
      <View style={styles.smallButtons}>
        <SmallButton icon="book" title={home.manual} hint={home.manualHint} onPress={() => router.push("/manual")} />
        <SmallButton icon="help" title={home.help} hint={home.helpHint} onPress={() => router.push("/help")} />
      </View>
    </Screen>
  );
}

function ListRow({ icon, title, hint, onPress }: { icon: IconName; title: string; hint: string; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} accessibilityRole="button" style={({ pressed }) => [styles.listRow, pressed && styles.pressed]}>
      <Icon name={icon} size={22} color={colors.text} />
      <View style={styles.listText}>
        <Text style={styles.listTitle}>{title}</Text>
        <Text style={styles.hint}>{hint}</Text>
      </View>
      <Icon name="chevron" size={18} color={colors.faint} />
    </Pressable>
  );
}

function SmallButton({ icon, title, hint, onPress }: { icon: IconName; title: string; hint: string; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} accessibilityRole="button" style={({ pressed }) => [styles.smallButton, pressed && styles.pressed]}>
      <Icon name={icon} size={18} color={colors.text} />
      <View style={styles.smallText}>
        <Text style={styles.smallTitle}>{title}</Text>
        <Text style={styles.smallHint}>{hint}</Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  header: { minHeight: 48, flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  officialName: { color: colors.muted, fontSize: 11, fontFamily: fonts.medium },
  player: { flexDirection: "row", alignItems: "center", gap: 10 },
  pressed: { opacity: 0.85 },
  online: { minHeight: 104, paddingVertical: 16, paddingHorizontal: 20, borderRadius: 24, borderWidth: 1.5, borderColor: colors.action, backgroundColor: colors.surface, flexDirection: "row", alignItems: "center", gap: 14 },
  onlineText: { flex: 1, gap: 4 },
  onlineTitle: { color: colors.text, fontSize: 24, fontFamily: fonts.display },
  onlineArrow: { width: 60, height: 60, borderRadius: 30, backgroundColor: colors.action, alignItems: "center", justifyContent: "center" },
  openMatch: { padding: 16, gap: 10, borderRadius: 20, borderWidth: 1.5, borderColor: colors.action, backgroundColor: colors.successSurface },
  openMatchTitle: { color: colors.text, fontSize: 17, fontFamily: fonts.display },
  practice: { height: 80, paddingHorizontal: 16, borderRadius: 20, borderWidth: 1, borderColor: colors.line, backgroundColor: colors.surface, flexDirection: "row", alignItems: "center", gap: 14 },
  practiceIcon: { width: 44, height: 44, borderRadius: 12, backgroundColor: colors.option, alignItems: "center", justifyContent: "center" },
  practiceText: { flex: 1, gap: 3 },
  practiceTitle: { color: colors.text, fontSize: 17, fontFamily: fonts.display },
  hint: { color: colors.muted, fontSize: 13, fontFamily: fonts.regular },
  list: { borderRadius: 20, borderWidth: 1, borderColor: colors.line, backgroundColor: colors.surface },
  listRow: { height: 66, paddingHorizontal: 16, flexDirection: "row", alignItems: "center", gap: 14 },
  listText: { flex: 1, gap: 2 },
  listTitle: { color: colors.text, fontSize: 16, fontFamily: fonts.semibold },
  smallButtons: { flexDirection: "row", gap: 12 },
  smallButton: { flex: 1, minHeight: 64, paddingVertical: 10, paddingHorizontal: 14, borderRadius: 14, borderWidth: 1, borderColor: colors.line, backgroundColor: colors.surface, flexDirection: "row", alignItems: "center", gap: 8 },
  smallText: { flexShrink: 1, gap: 2 },
  smallTitle: { color: colors.text, fontSize: 14, fontFamily: fonts.semibold },
  smallHint: { color: colors.muted, fontSize: 12, fontFamily: fonts.regular },
});
