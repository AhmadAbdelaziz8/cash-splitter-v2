import { StyleSheet, Text, type TextProps } from "react-native";
import { FONTS, useColors, type ColorName } from "@/theme";

export interface AppTextProps extends TextProps {
  variant?: keyof typeof styles;
  color?: ColorName;
  center?: boolean;
}

/** The only place that sets a font, size and colour together. */
export function AppText({
  variant = "body",
  color = "text",
  center = false,
  style,
  ...props
}: AppTextProps) {
  const colors = useColors();

  return (
    <Text
      // Big text is already big: let it grow a little, so it never leaves the screen.
      maxFontSizeMultiplier={BIG.has(variant) ? 1.15 : 1.6}
      style={[styles[variant], { color: colors[color] }, center && centered, style]}
      {...props}
    />
  );
}

const centered = { textAlign: "center" } as const;
const BIG = new Set(["display", "title", "heading", "amount"]);

const styles = StyleSheet.create({
  display: { fontFamily: FONTS.black, fontSize: 62, lineHeight: 60, letterSpacing: -1.4 },
  title: { fontFamily: FONTS.black, fontSize: 42, lineHeight: 44, letterSpacing: -0.8 },
  heading: { fontFamily: FONTS.black, fontSize: 28, lineHeight: 32, letterSpacing: -0.4 },
  amount: {
    fontFamily: FONTS.black,
    fontSize: 46,
    lineHeight: 48,
    letterSpacing: -0.8,
    fontVariant: ["tabular-nums"],
  },
  body: { fontFamily: FONTS.medium, fontSize: 18, lineHeight: 25 },
  item: { fontFamily: FONTS.bold, fontSize: 18, lineHeight: 22, fontVariant: ["tabular-nums"] },
  small: { fontFamily: FONTS.medium, fontSize: 16, lineHeight: 21, fontVariant: ["tabular-nums"] },
  label: { fontFamily: FONTS.bold, fontSize: 20, lineHeight: 24 },
  link: { fontFamily: FONTS.bold, fontSize: 18, lineHeight: 22 },
});
