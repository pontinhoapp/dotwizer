import { StyleSheet, View } from "react-native";
import { CardBack } from "@/shared/cards/Card";

export function ClosedCard({ width }: { width: number }) {
  return (
    <View>
      <CardBack width={width} />
      <View style={[StyleSheet.absoluteFill, styles.shade, { borderRadius: width * 0.06 }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  shade: { backgroundColor: "rgba(6, 16, 11, 0.58)" },
});
