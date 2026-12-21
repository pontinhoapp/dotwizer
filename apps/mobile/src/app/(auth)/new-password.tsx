import { useSession } from "@/features/auth/SessionProvider";
import { useSignOut } from "@/features/auth/useSignOut";
import { PasswordSheet } from "@/features/profile/PasswordSheet";
import { ErrorLine } from "@/shared/ui/Notice";
import { Screen } from "@/shared/ui/Screen";

export default function NewPassword() {
  const { releaseEntry } = useSession();
  const { signOut, error } = useSignOut();

  return (
    <Screen>
      <PasswordSheet onSaved={releaseEntry} onCancel={signOut} />
      <ErrorLine text={error} />
    </Screen>
  );
}
