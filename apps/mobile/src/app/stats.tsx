import { router } from "expo-router";
import { StatsScreen } from "@/features/stats/StatsScreen";

export default function Stats() {
  return <StatsScreen onPlay={() => router.push("/lobby")} />;
}
