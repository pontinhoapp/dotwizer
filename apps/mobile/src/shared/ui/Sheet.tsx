import type { ReactNode } from "react";
import { KeyboardAvoidingView, Modal, StyleSheet, View } from "react-native";
import { colors } from "@/shared/theme/colors";
import { useKeyboardInset } from "./useKeyboardInset";

const KEYBOARD_BEHAVIOR = process.env.EXPO_OS === "ios" ? "padding" : undefined;

type Props = { visible: boolean; onClose: () => void; children: ReactNode };

export function Sheet({ visible, onClose, children }: Props) {
  const keyboardInset = useKeyboardInset();

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <KeyboardAvoidingView behavior={KEYBOARD_BEHAVIOR} style={[styles.backdrop, keyboardInset > 0 && { paddingBottom: keyboardInset }]}>
        <View accessibilityViewIsModal style={styles.sheet}>
          <View style={styles.grabber} aria-hidden />
          {children}
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, justifyContent: "flex-end", backgroundColor: "rgba(0, 0, 0, 0.62)" },
  sheet: { maxHeight: "92%", gap: 14, paddingTop: 14, paddingHorizontal: 20, paddingBottom: 34, borderTopLeftRadius: 28, borderTopRightRadius: 28, borderTopWidth: 1, borderColor: colors.line, backgroundColor: colors.surface },
  grabber: { alignSelf: "center", width: 40, height: 4, borderRadius: 2, backgroundColor: colors.lineStrong, marginBottom: 8 },
});
