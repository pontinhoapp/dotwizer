import { goBackOrHome } from "@/shared/navigation/goBackOrHome";
import { Button } from "@/shared/ui/Button";
import { Screen } from "@/shared/ui/Screen";
import { ScreenHeader } from "@/shared/ui/ScreenHeader";
import { TextField } from "@/shared/ui/TextField";
import auth from "@/messages/auth.json";
import lobby from "@/messages/lobby.json";
import { CodeStep } from "./LoginScreen";
import { useEmailLogin } from "./useEmailLogin";

export function RecoverScreen() {
  const login = useEmailLogin({ hold: "newPassword" });

  return (
    <Screen>
      <ScreenHeader title={auth.recoverTitle} backLabel={lobby.back} onBack={goBackOrHome} />
      {login.codeSent ? (
        <CodeStep login={login} />
      ) : (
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
            onSubmitEditing={login.requestCode}
            error={login.emailError}
          />
          <Button title={login.sending ? auth.sending : auth.sendCode} onPress={login.requestCode} disabled={!login.canRequestCode} loading={login.sending} />
        </>
      )}
    </Screen>
  );
}
