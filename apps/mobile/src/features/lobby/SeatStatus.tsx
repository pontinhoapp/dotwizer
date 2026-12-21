import { Pressable, StyleSheet, Text, View } from "react-native";
import { colors } from "@/shared/theme/colors";
import { fonts } from "@/shared/theme/fonts";
import lobby from "@/messages/lobby.json";

type Props = { lockSeconds: number; countdownSeconds: number; onLeave: () => void };

export function SeatStatus({ lockSeconds, countdownSeconds, onLeave }: Props) {
  const starting = countdownSeconds > 0;

  if (!starting && lockSeconds > 0) {
    return <Text style={styles.waiting}>{lobby.waitSeconds.replace("{seconds}", String(lockSeconds))}</Text>;
  }
  return (
    <View style={styles.status}>
      {starting && <Text style={styles.starting}>{lobby.startsIn.replace("{seconds}", String(countdownSeconds))}</Text>}
      <Pressable onPress={onLeave} accessibilityRole="button" style={({ pressed }) => [styles.leave, pressed && styles.pressed]}>
        <Text style={styles.leaveText}>{lobby.leaveTable}</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  status: { flexDirection: "row", alignItems: "center", gap: 8 },
  waiting: { minHeight: 44, lineHeight: 44, color: colors.optionText, fontSize: 16, fontFamily: fonts.display, fontVariant: ["tabular-nums"] },
  starting: { color: colors.optionText, fontSize: 14, fontFamily: fonts.semibold, fontVariant: ["tabular-nums"] },
  leave: { minHeight: 44, paddingHorizontal: 8, justifyContent: "center" },
  pressed: { opacity: 0.6 },
  leaveText: { color: colors.action, fontSize: 15, fontFamily: fonts.semibold },
});
