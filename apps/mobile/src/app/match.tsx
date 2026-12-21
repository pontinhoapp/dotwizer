import { Redirect } from "expo-router";
import { useSession } from "@/features/auth/SessionProvider";
import { Match } from "@/features/match/Match";
import { useSeat } from "@/features/match/useSeat";

export default function MatchScreen() {
  const { userId } = useSession();
  const { seat } = useSeat();

  if (seat) {
    return <Redirect href="/lobby" />;
  }
  return <Match userId={userId ?? undefined} />;
}
