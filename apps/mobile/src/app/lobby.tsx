import { Redirect, useFocusEffect } from "expo-router";
import { OpenMatchPrompt } from "@/features/lobby/OpenMatchPrompt";
import { PreRoom } from "@/features/lobby/PreRoom";
import { useMatch } from "@/features/match/MatchProvider";
import { useSeat } from "@/features/match/useSeat";
import { BalanceCard } from "@/features/wallet/BalanceCard";
import { useWallet } from "@/features/wallet/useWallet";
import { goBackOrHome } from "@/shared/navigation/goBackOrHome";
import { Screen } from "@/shared/ui/Screen";
import { ScreenHeader } from "@/shared/ui/ScreenHeader";
import home from "@/messages/home.json";
import lobby from "@/messages/lobby.json";

export default function Lobby() {
  const { room, connecting, error, openMatch, canResume, join, resume, dismissOpenMatch, checkSeat, leave } = useMatch();
  useFocusEffect(checkSeat);
  const { inMatch, seat } = useSeat();
  const { balance } = useWallet();

  function goBack() {
    if (seat) {
      return;
    }
    dismissOpenMatch();
    goBackOrHome();
  }

  if (inMatch) {
    return <Redirect href="/match" />;
  }

  return (
    <Screen>
      <ScreenHeader title={home.playOnline} backLabel={lobby.back} onBack={goBack}>
        {!openMatch && <BalanceCard balance={balance} />}
      </ScreenHeader>
      {openMatch ? (
        <OpenMatchPrompt canResume={canResume} connecting={connecting} error={error} onResume={resume} onBack={goBack} />
      ) : (
        <PreRoom balance={balance ?? 0} connecting={connecting || (room !== undefined && !seat)} error={error} seat={seat} onConfirm={join} onLeave={leave} />
      )}
    </Screen>
  );
}
