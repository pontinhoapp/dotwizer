import { useState } from "react";
import { Pressable, StyleSheet, Text } from "react-native";
import { PasswordSheet } from "@/features/profile/PasswordSheet";
import { goBackOrHome } from "@/shared/navigation/goBackOrHome";
import { colors } from "@/shared/theme/colors";
import { fonts } from "@/shared/theme/fonts";
import { Icon } from "@/shared/ui/Icon";
import { Screen } from "@/shared/ui/Screen";
import { ScreenHeader } from "@/shared/ui/ScreenHeader";
import { Sheet } from "@/shared/ui/Sheet";
import lobby from "@/messages/lobby.json";
import settings from "@/messages/settings.json";

export default function Security() {
  const [changingPassword, setChangingPassword] = useState(false);
  const close = () => setChangingPassword(false);

  return (
    <Screen>
      <ScreenHeader title={settings.security} backLabel={lobby.back} onBack={goBackOrHome} />
      <Pressable onPress={() => setChangingPassword(true)} accessibilityRole="button" style={({ pressed }) => [styles.row, pressed && styles.pressed]}>
        <Text style={styles.title}>{settings.changePassword}</Text>
        <Icon name="chevron" size={18} color={colors.faint} />
      </Pressable>
      <Sheet visible={changingPassword} onClose={close}>
        <PasswordSheet onSaved={close} onCancel={close} />
      </Sheet>
    </Screen>
  );
}

const styles = StyleSheet.create({
  row: { height: 58, paddingHorizontal: 16, flexDirection: "row", alignItems: "center", gap: 14, borderRadius: 20, borderWidth: 1, borderColor: colors.line, backgroundColor: colors.surface },
  pressed: { opacity: 0.85 },
  title: { flex: 1, color: colors.text, fontSize: 16, fontFamily: fonts.semibold },
});
