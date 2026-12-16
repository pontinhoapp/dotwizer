import { StyleSheet } from "react-native";
import { Link, type Href } from "expo-router";
import { colors } from "@/shared/theme/colors";
import { fonts } from "@/shared/theme/fonts";

type Props = { title: string; href: Href; align?: "flex-start" | "center" };

export function TextLink({ title, href, align = "center" }: Props) {
  return (
    <Link href={href} style={[styles.link, { alignSelf: align }]}>
      {title}
    </Link>
  );
}

const styles = StyleSheet.create({
  link: { paddingVertical: 10, color: colors.textSoft, fontSize: 14, fontFamily: fonts.semibold, textDecorationLine: "underline" },
});
