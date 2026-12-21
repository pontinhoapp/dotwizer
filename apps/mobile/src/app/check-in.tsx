import { Redirect } from "expo-router";
import { CheckInScreen } from "@/features/progress/CheckInScreen";
import { useWallet } from "@/features/wallet/useWallet";
import { goBackOrHome } from "@/shared/navigation/goBackOrHome";

export default function CheckIn() {
  const { dailyBonusAvailable } = useWallet();

  if (dailyBonusAvailable) {
    return <Redirect href="/" />;
  }
  return <CheckInScreen onClose={goBackOrHome} />;
}
