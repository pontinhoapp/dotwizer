import { useEffect } from "react";
import { StyleSheet, Text, View } from "react-native";
import { colors } from "@/shared/theme/colors";
import { fonts } from "@/shared/theme/fonts";
import { Confetti } from "@/shared/ui/Confetti";
import auth from "@/messages/auth.json";

const VISIBLE_MS = 4000;

export function SignUpSuccess({ onFinished }: { onFinished: () => void }) {
  useEffect(() => {
    const timer = setTimeout(onFinished, VISIBLE_MS);
    return () => clearTimeout(timer);
  }, [onFinished]);

  return (
    <View style={styles.screen}>
      <View accessibilityRole="alert" style={styles.messages}>
        <Text style={styles.title}>{auth.signUpSuccess}</Text>
        <Text style={styles.haveFun}>{auth.haveFun}</Text>
      </View>
      <Confetti />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, alignItems: "center", justifyContent: "center", paddingHorizontal: 28, backgroundColor: colors.night, backgroundImage: colors.nightGlow },
  messages: { maxWidth: 420, gap: 12 },
  title: { color: colors.text, fontSize: 26, lineHeight: 36, textAlign: "center", fontFamily: fonts.display },
  haveFun: { color: colors.action, fontSize: 20, lineHeight: 28, textAlign: "center", fontFamily: fonts.semibold },
});
