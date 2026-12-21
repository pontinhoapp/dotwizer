import { useSession } from "@/features/auth/SessionProvider";
import { SignUpSuccess } from "@/features/auth/SignUpSuccess";
import { useSignOut } from "@/features/auth/useSignOut";
import { ProfileSetupScreen } from "@/features/profile/ProfileSetupScreen";
import { useProfileSetup } from "@/features/profile/useProfileSetup";

export default function ProfileSetup() {
  const { holdEntry, releaseEntry } = useSession();
  const { signOut, error } = useSignOut();
  const setup = useProfileSetup({ onSaved: () => holdEntry("welcome") });

  if (setup.saved) {
    return <SignUpSuccess onFinished={releaseEntry} />;
  }
  return <ProfileSetupScreen setup={{ ...setup, error: setup.error || error }} onConfirm={setup.submit} onBack={signOut} />;
}
