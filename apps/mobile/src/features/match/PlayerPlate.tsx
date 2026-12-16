import { useEffect } from "react";
import { StyleSheet, Text, View } from "react-native";
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from "react-native-reanimated";
import { Avatar } from "@/shared/ui/Avatar";
import { Icon } from "@/shared/ui/Icon";
import { colors } from "@/shared/theme/colors";
import { fonts } from "@/shared/theme/fonts";
import match from "@/messages/match.json";
import { TurnTimer, type TurnClock } from "./TurnTimer";

type Props = {
  name: string;
  photoUrl?: string;
  points?: number;
  eliminated?: boolean;
  sittingOut?: boolean;
  offline?: boolean;
  isTurn?: boolean;
  turn: TurnClock;
  narrow?: boolean;
  showPoints?: boolean;
};

function details(points?: number, eliminated?: boolean, sittingOut?: boolean) {
  if (eliminated) {
    return match.eliminated;
  }
  if (sittingOut) {
    return match.sittingOut;
  }
  if (points === undefined) {
    return undefined;
  }
  return match.points.replace("{points}", String(points));
}

export function PlayerPlate({ name, photoUrl, points, eliminated = false, sittingOut = false, offline = false, isTurn = false, turn, narrow = false, showPoints = false }: Props) {
  const scale = useSharedValue(1);
  const spoken = [name, details(points, eliminated, sittingOut), offline && match.offline].filter(Boolean).join(", ");

  useEffect(() => {
    scale.set(withSpring(isTurn ? 1.06 : 1, { duration: 250, dampingRatio: 0.7 }));
  }, [isTurn, scale]);

  const plateStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.get() }] }));

  return (
    <Animated.View accessible accessibilityRole="image" accessibilityLabel={spoken} accessibilityState={{ selected: isTurn }} style={[plateStyle, styles.plate, (eliminated || sittingOut) && styles.dimmed]}>
      <View style={[styles.ring, isTurn && styles.ringTurn]}>
        <Avatar name={name} size={narrow ? NARROW_PHOTO_SIZE : PHOTO_SIZE} photoUrl={photoUrl} />
        {offline && (
          <View style={styles.offline}>
            <Icon name="offline" size={11} color={colors.textSoft} />
          </View>
        )}
      </View>
      <View style={styles.timer}>{isTurn && <TurnTimer duration={turn.duration} turnNumber={turn.number} />}</View>
      {showPoints && points !== undefined && <Text style={styles.points}>{match.points.replace("{points}", String(points))}</Text>}
    </Animated.View>
  );
}

const PHOTO_SIZE = 32;
const NARROW_PHOTO_SIZE = 28;

const styles = StyleSheet.create({
  plate: { alignItems: "stretch", gap: 5 },
  dimmed: { opacity: 0.45 },
  ring: { borderRadius: 30, borderWidth: 2, borderColor: "transparent" },
  ringTurn: { borderColor: colors.action },
  timer: { height: 2 },
  points: { color: colors.feltSoft, fontSize: 11, fontFamily: fonts.semibold, textAlign: "center", fontVariant: ["tabular-nums"] },
  offline: { position: "absolute", right: -4, bottom: -4, width: 20, height: 20, borderRadius: 10, borderWidth: 1, borderColor: colors.lineStrong, backgroundColor: colors.plate, alignItems: "center", justifyContent: "center" },
});
