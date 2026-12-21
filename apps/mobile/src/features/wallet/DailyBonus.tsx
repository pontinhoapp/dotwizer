import { DAILY_BONUS } from "@pontinho/rules";
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from "react-native";
import { CardBack } from "@/shared/cards/Card";
import { colors } from "@/shared/theme/colors";
import { fonts } from "@/shared/theme/fonts";
import wallet from "@/messages/wallet.json";

const CARD_WIDTH = 24;

type Props = { pending: boolean; onClaim: () => void };

export function DailyBonus({ pending, onClaim }: Props) {
  return (
    <Pressable onPress={onClaim} disabled={pending} accessibilityRole="button" accessibilityState={{ busy: pending }} style={({ pressed }) => [styles.button, pressed && styles.pressed]}>
      {pending ? <ActivityIndicator size="small" color={colors.action} /> : (
        <View style={styles.card} aria-hidden>
          <CardBack width={CARD_WIDTH} />
        </View>
      )}
      <Text style={styles.text}>{wallet.checkIn}</Text>
      <Text style={styles.amount}>{wallet.checkInAmount.replace("{amount}", String(DAILY_BONUS))}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: { height: 54, paddingHorizontal: 16, borderRadius: 16, borderWidth: 1, borderColor: colors.lineStrong, backgroundColor: colors.surface, flexDirection: "row", alignItems: "center", gap: 12 },
  pressed: { opacity: 0.85 },
  card: { transform: [{ rotate: "-8deg" }] },
  text: { flex: 1, color: colors.text, fontSize: 16, fontFamily: fonts.semibold },
  amount: { color: colors.coin, fontSize: 14, fontFamily: fonts.bold },
});
