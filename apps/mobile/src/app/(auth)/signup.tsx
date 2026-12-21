import { useEffect } from "react";
import { useSession } from "@/features/auth/SessionProvider";
import { SignUpAccountScreen, SignUpCodeScreen } from "@/features/auth/SignUpScreen";
import { SignUpSuccess } from "@/features/auth/SignUpSuccess";
import { useSignOut } from "@/features/auth/useSignOut";
import { useSignUp } from "@/features/auth/useSignUp";
import { ProfileSetupScreen } from "@/features/profile/ProfileSetupScreen";
import { useProfileSetup } from "@/features/profile/useProfileSetup";
import { goBackOrHome } from "@/shared/navigation/goBackOrHome";

export default function SignUp() {
  const { releaseEntry } = useSession();
  const setup = useProfileSetup({ onLocked: releaseEntry });
  const signUp = useSignUp({ onReady: setup.submit, onExistingAccount: releaseEntry });
  const { signOut, error } = useSignOut({ onSignedOut: goBackOrHome });

  function backToDetails() {
    setup.fix();
    signUp.login.changeEmail();
  }

  useEffect(() => releaseEntry, [releaseEntry]);

  if (setup.saved) {
    return <SignUpSuccess onFinished={releaseEntry} />;
  }
  if (signUp.step === "account") {
    return <SignUpAccountScreen signUp={signUp} onBack={signUp.verified ? signOut : goBackOrHome} />;
  }
  if (signUp.step === "code") {
    return <SignUpCodeScreen signUp={signUp} onBack={backToDetails} />;
  }
  return (
    <ProfileSetupScreen
      setup={{ ...setup, error: setup.error || error }}
      onConfirm={signUp.verified ? setup.submit : signUp.login.requestCode}
      confirming={signUp.login.sending || signUp.preparing}
      onBack={signUp.verified ? signOut : signUp.backToAccount}
    />
  );
}
