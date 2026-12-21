import { Pressable, StyleSheet, Text, View } from "react-native";
import { useQuery } from "@tanstack/react-query";
import { useIsFocused } from "expo-router";
import { progressQueryOptions } from "@/shared/api/progress";
import { formatChips } from "@/shared/format/numbers";
import { Icon } from "@/shared/ui/Icon";
import { colors } from "@/shared/theme/colors";
import { fonts } from "@/shared/theme/fonts";
import messages from "@/messages/progress.json";

const UNKNOWN = "—";

export function ProgressCard({ onPress }: { onPress: () => void }) {
  const isFocused = useIsFocused();
  const { data: progress } = useQuery({ ...progressQueryOptions(), subscribed: isFocused });

  return (
    <Pressable onPress={onPress} accessibilityRole="button" style={({ pressed }) => [styles.card, pressed && styles.pressed]}>
      <View style={styles.levelCard}>
        <Text style={styles.levelLabel}>{messages.levelLabel}</Text>
        <Text style={styles.level}>{progress ? progress.level : UNKNOWN}</Text>
      </View>
      <View style={styles.main}>
        <Text style={styles.value}>{progress ? formatChips(progress.points) : UNKNOWN}</Text>
        <Text style={styles.detail}>{messages.pointsLabel}</Text>
      </View>
      <View style={styles.ranking}>
        <Text style={styles.value}>{progress?.position ? messages.position.replace("{position}", formatChips(progress.position)) : UNKNOWN}</Text>
        <Text style={styles.detail}>{messages.ranking}</Text>
      </View>
      <Icon name="chevron" size={18} color={colors.feltText} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: { paddingVertical: 10, paddingHorizontal: 16, borderRadius: 20, backgroundColor: colors.feltNight, backgroundImage: colors.feltCard, flexDirection: "row", alignItems: "center", gap: 16 },
  pressed: { opacity: 0.85 },
  levelCard: { width: 52, height: 68, borderRadius: 8, backgroundColor: colors.action, alignItems: "center", justifyContent: "center", transform: [{ rotate: "-5deg" }], boxShadow: "0 4px 10px rgba(0, 0, 0, 0.35)" },
  levelLabel: { color: colors.onAction, fontSize: 12, fontFamily: fonts.bold },
  main: { flex: 1, minWidth: 0, gap: 2 },
  level: { color: colors.onAction, fontSize: 20, lineHeight: 26, fontFamily: fonts.display },
  detail: { color: colors.feltText, fontSize: 13, fontFamily: fonts.medium, fontVariant: ["tabular-nums"] },
  ranking: { alignItems: "flex-end", gap: 2 },
  value: { color: colors.onSelected, fontSize: 20, fontFamily: fonts.display },
});
