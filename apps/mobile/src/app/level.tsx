import { LevelScreen } from "@/features/progress/LevelScreen";
import { useWallet } from "@/features/wallet/useWallet";

export default function Level() {
  const { dailyBonusAvailable } = useWallet();

  return <LevelScreen checkedIn={dailyBonusAvailable === undefined ? undefined : !dailyBonusAvailable} />;
}
