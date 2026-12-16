import { StyleSheet, Text, View } from "react-native";
import { SESSION_END_TEXTS, useSessionEndReason } from "@/shared/api/sessionEnd";
import { Button } from "@/shared/ui/Button";
import { CardTrio } from "@/shared/ui/CardTrio";
import { Logo } from "@/shared/ui/Logo";
import { ErrorLine, Notice } from "@/shared/ui/Notice";
import { Screen } from "@/shared/ui/Screen";
import { TextField } from "@/shared/ui/TextField";
import { TextLink } from "@/shared/ui/TextLink";
import { colors } from "@/shared/theme/colors";
import { fonts } from "@/shared/theme/fonts";
import auth from "@/messages/auth.json";
import { CodeField } from "./CodeField";
import { DevLogin } from "./DevLogin";
import { useEmailLogin } from "./useEmailLogin";

type EmailLogin = ReturnType<typeof useEmailLogin>;
type CodeLogin = Pick<EmailLogin, "email" | "code" | "setCode" | "codeError" | "confirmCode" | "canConfirmCode" | "checking" | "changeEmail">;

function EmailStep({ login }: { login: EmailLogin }) {
  return (
    <>
      <TextField
        label={auth.emailLabel}
        value={login.email}
        onChangeText={login.setEmail}
        placeholder={auth.emailPlaceholder}
        keyboardType="email-address"
        autoCapitalize="none"
        autoComplete="email"
        textContentType="emailAddress"
        error={login.emailError}
      />
      <TextField
        label={auth.passwordLabel}
        value={login.password}
        onChangeText={login.setPassword}
        secureTextEntry
        autoComplete="current-password"
        textContentType="password"
        onSubmitEditing={login.signIn}
        error={login.passwordError}
      />
      <TextLink title={auth.forgotPassword} href="/recover" align="flex-start" />
      <Button title={login.signingIn ? auth.checking : auth.usePassword} onPress={login.signIn} disabled={!login.canSignInWithPassword} loading={login.signingIn} />
      <Button title={login.sending ? auth.sending : auth.useCode} onPress={login.requestCode} variant="plain" disabled={!login.canRequestCode} loading={login.sending} />
      <View style={styles.signUp}>
        <Text style={styles.noAccount}>{auth.noAccount}</Text>
        <TextLink title={auth.signUpLink} href="/signup" />
      </View>
    </>
  );
}

export function CodeStep({ login }: { login: CodeLogin }) {
  return (
    <>
      <Text style={styles.hint}>{auth.codeSentTo.replace("{email}", login.email.trim())}</Text>
      <CodeField value={login.code} onChange={login.setCode} onSubmit={login.confirmCode} invalid={login.codeError !== ""} />
      <ErrorLine text={login.codeError} />
      <Button
        title={login.checking ? auth.checking : auth.confirmCode}
        onPress={login.confirmCode}
        disabled={!login.canConfirmCode}
        loading={login.checking}
      />
      <Button title={auth.changeEmail} onPress={login.changeEmail} variant="plain" />
    </>
  );
}

export function LoginScreen({ notice }: { notice?: string }) {
  const login = useEmailLogin();
  const sessionEnd = useSessionEndReason();

  return (
    <Screen glow>
      <View style={styles.hero}>
        <CardTrio width={60} />
        <Logo size={34} />
      </View>
      {notice && <Notice text={notice} tone="neutral" />}
      {sessionEnd && <Notice text={SESSION_END_TEXTS[sessionEnd]} tone={sessionEnd === "expired" ? "neutral" : "danger"} />}
      {login.codeSent ? <CodeStep login={login} /> : <EmailStep login={login} />}
      {!login.codeSent && <DevLogin />}
    </Screen>
  );
}

const styles = StyleSheet.create({
  hero: { flex: 1, minHeight: 260, alignItems: "center", justifyContent: "center", gap: 22 },
  signUp: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 6 },
  noAccount: { color: colors.textSoft, fontSize: 14, fontFamily: fonts.regular },
  hint: { color: colors.textSoft, fontSize: 15, fontFamily: fonts.regular, lineHeight: 22 },
});
