import { useEffect } from "react";
import { useSession } from "@/features/auth/SessionProvider";
import { SignUpAccountScreen, SignUpCodeScreen } from "@/features/auth/SignUpScreen";
import { SignUpSuccess } from "@/features/auth/SignUpSuccess";
import { useSignUp } from "@/features/auth/useSignUp";
import { ProfileSetupScreen } from "@/features/profile/ProfileSetupScreen";
import { useProfileSetup } from "@/features/profile/useProfileSetup";

export default function SignUp() {
  const { releaseEntry } = useSession();
  const setup = useProfileSetup({ onLocked: releaseEntry });
  const signUp = useSignUp({ onReady: setup.submit, onExistingAccount: releaseEntry });

  useEffect(() => releaseEntry, [releaseEntry]);

  if (setup.saved) {
    return <SignUpSuccess onFinished={releaseEntry} />;
  }
  if (signUp.step === "account") {
    return <SignUpAccountScreen signUp={signUp} />;
  }
  if (signUp.step === "code") {
    return <SignUpCodeScreen signUp={signUp} />;
  }
  return (
    <ProfileSetupScreen
      setup={setup}
      onConfirm={signUp.verified ? setup.submit : signUp.login.requestCode}
      confirming={signUp.login.sending || signUp.preparing}
      onBack={signUp.verified ? undefined : signUp.backToAccount}
    />
  );
}
