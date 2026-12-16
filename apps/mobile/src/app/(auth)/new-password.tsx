import { useSession } from "@/features/auth/SessionProvider";
import { PasswordSheet } from "@/features/profile/PasswordSheet";
import { Screen } from "@/shared/ui/Screen";

export default function NewPassword() {
  const { releaseEntry } = useSession();

  return (
    <Screen>
      <PasswordSheet onSaved={releaseEntry} />
    </Screen>
  );
}
