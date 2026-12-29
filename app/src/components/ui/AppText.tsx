import { Text, type TextProps } from "react-native";
import { cx } from "@/lib/utils/cx";

/** Family + size for each type-scale step (docs/design/theme.md, section 4.3). */
const VARIANTS = {
  display: { font: "font-display", size: "text-display" },
  "title-lg": { font: "font-heading", size: "text-title-lg" },
  title: { font: "font-heading", size: "text-title" },
  headline: { font: "font-sans-semibold", size: "text-headline" },
  body: { font: "font-sans", size: "text-body" },
  "body-medium": { font: "font-sans-medium", size: "text-body-medium" },
  callout: { font: "font-sans-medium", size: "text-callout" },
  label: { font: "font-sans-bold", size: "text-label" },
  "label-lg": { font: "font-sans-bold", size: "text-label-lg" },
  caption: { font: "font-sans-medium", size: "text-caption" },
  overline: { font: "font-sans-bold", size: "text-overline uppercase" },
  numeral: { font: "font-heading", size: "text-caption" },
  "money-xl": { font: "font-display", size: "text-money-xl" },
  "money-lg": { font: "font-display", size: "text-money-lg" },
  money: { font: "font-heading", size: "text-money" },
  "money-sm": { font: "font-sans-semibold", size: "text-money-sm" },
} as const;

/** Overrides the variant's family with a Plus Jakarta Sans weight. */
const WEIGHTS = {
  regular: "font-sans",
  medium: "font-sans-medium",
  semibold: "font-sans-semibold",
  bold: "font-sans-bold",
} as const;

const TONES = {
  text: "text-text",
  muted: "text-text-muted",
  subtle: "text-text-subtle",
  primary: "text-primary",
  success: "text-success",
  warning: "text-warning",
  danger: "text-danger",
  "accent-ink": "text-accent-ink",
  "primary-foreground": "text-primary-foreground",
  "danger-foreground": "text-danger-foreground",
  white: "text-white",
} as const;

type TextVariant = keyof typeof VARIANTS;
type TextWeight = keyof typeof WEIGHTS;
export type TextTone = keyof typeof TONES;

export interface AppTextProps extends TextProps {
  variant?: TextVariant;
  tone?: TextTone;
  weight?: TextWeight;
  /** Fixed-width digits, for amounts and counts. */
  tabular?: boolean;
  className?: string;
}

/** The only place that combines font, size and colour classes. */
export function AppText({
  variant = "body",
  tone = "text",
  weight,
  tabular = false,
  className,
  style,
  ...props
}: AppTextProps) {
  const { font, size } = VARIANTS[variant];

  return (
    <Text
      className={cx(weight ? WEIGHTS[weight] : font, size, TONES[tone], className)}
      style={[tabular && { fontVariant: ["tabular-nums"] }, style]}
      {...props}
    />
  );
}
