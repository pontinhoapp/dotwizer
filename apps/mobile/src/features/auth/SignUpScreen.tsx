import { StyleSheet, Text } from "react-native";
import { goBackOrHome } from "@/shared/navigation/goBackOrHome";
import { Button } from "@/shared/ui/Button";
import { Screen } from "@/shared/ui/Screen";
import { ScreenHeader } from "@/shared/ui/ScreenHeader";
import { TextField } from "@/shared/ui/TextField";
import { colors } from "@/shared/theme/colors";
import { fonts } from "@/shared/theme/fonts";
import auth from "@/messages/auth.json";
import lobby from "@/messages/lobby.json";
import { CodeStep } from "./LoginScreen";
import type { useSignUp } from "./useSignUp";

type Props = { signUp: ReturnType<typeof useSignUp> };

export function SignUpAccountScreen({ signUp }: Props) {
  const { login } = signUp;

  return (
    <Screen>
      <ScreenHeader title={auth.signUp} backLabel={lobby.back} onBack={goBackOrHome} />
      <TextField
        label={auth.emailLabel}
        value={login.email}
        onChangeText={login.setEmail}
        placeholder={auth.emailPlaceholder}
        keyboardType="email-address"
        autoCapitalize="none"
        autoComplete="email"
        textContentType="emailAddress"
        editable={!signUp.verified}
        error={login.emailError}
      />
      <TextField
        label={auth.passwordLabel}
        value={login.password}
        onChangeText={login.setPassword}
        secureTextEntry
        autoComplete="new-password"
        textContentType="newPassword"
        onSubmitEditing={signUp.continueToDetails}
        error={signUp.passwordError}
      />
      <Text style={styles.hint}>{auth.passwordHint}</Text>
      <Button title={auth.continue} onPress={signUp.continueToDetails} disabled={!signUp.canContinue} />
    </Screen>
  );
}

export function SignUpCodeScreen({ signUp }: Props) {
  return (
    <Screen>
      <ScreenHeader title={auth.signUp} backLabel={lobby.back} onBack={signUp.backToAccount} />
      <CodeStep login={{ ...signUp.login, changeEmail: signUp.backToAccount }} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  hint: { color: colors.muted, fontSize: 12.5, fontFamily: fonts.medium },
});
