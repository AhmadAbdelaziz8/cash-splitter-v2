/**
 * Type tokens (docs/design/theme.md, section 4). Sizes are px strings because
 * NativeWind's native rem is 14, not 16.
 *
 * Each weight is its own family (Android ignores fontWeight for custom fonts),
 * so the names must match the keys loaded in fonts.ts.
 */

const fontFamily = {
  display: "BricolageGrotesque_800ExtraBold",
  heading: "BricolageGrotesque_700Bold",
  sans: "PlusJakartaSans_400Regular",
  "sans-medium": "PlusJakartaSans_500Medium",
  "sans-semibold": "PlusJakartaSans_600SemiBold",
  "sans-bold": "PlusJakartaSans_700Bold",
};

const size = (px, lineHeight, letterSpacing = "0px") => [
  `${px}px`,
  { lineHeight: `${lineHeight}px`, letterSpacing },
];

const fontSize = {
  display: size(40, 44, "-1px"),
  "title-lg": size(28, 34, "-0.5px"),
  title: size(22, 28, "-0.3px"),
  headline: size(17, 24),
  body: size(16, 24),
  "body-medium": size(16, 22),
  callout: size(15, 22),
  label: size(16, 20, "0.1px"),
  "label-lg": size(17, 22, "0.1px"),
  caption: size(13, 18, "0.1px"),
  overline: size(12, 16, "1.2px"),
  "money-xl": size(44, 48, "-1px"),
  "money-lg": size(28, 32, "-0.6px"),
  money: size(17, 22, "-0.2px"),
  "money-sm": size(15, 20),
};

module.exports = { fontFamily, fontSize };
