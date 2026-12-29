import { StyleSheet, View } from "react-native";
import { useColors } from "@/theme";
import { Icon, type IconName } from "./Icon";

interface StickerProps {
  icon: IconName;
  /** Pink for good news, yellow for "something needs you". */
  tone?: "me" | "you";
}

/** The big tilted round sticker on message screens. */
export function Sticker({ icon, tone = "you" }: StickerProps) {
  const colors = useColors();

  return (
    <View style={[styles.sticker, { backgroundColor: colors[tone] }]}>
      <Icon name={icon} size={60} color={tone === "me" ? colors.onMe : colors.ink} />
    </View>
  );
}

const styles = StyleSheet.create({
  sticker: {
    width: 124,
    height: 124,
    borderRadius: 62,
    alignItems: "center",
    justifyContent: "center",
    transform: [{ rotate: "-9deg" }],
  },
});
