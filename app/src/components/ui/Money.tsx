import { View } from "react-native";
import { cx } from "@/lib/utils/cx";
import { CURRENCY_SYMBOL, formatAmount, formatMoney } from "@/lib/utils/money";
import { AppText, type TextTone } from "./AppText";

const SIZES = {
  sm: { variant: "money-sm", symbol: null },
  md: { variant: "money", symbol: null },
  // The large sizes draw a smaller "$" (about 60%), top-aligned.
  lg: { variant: "money-lg", symbol: "money" },
  xl: { variant: "money-xl", symbol: "money-lg" },
} as const;

const TONES = {
  text: "text",
  money: "success",
  muted: "muted",
} as const satisfies Record<string, TextTone>;

export interface MoneyProps {
  value: number;
  size?: keyof typeof SIZES;
  /** `money` (green) is only for what someone owes: totals, Your share, your part. */
  tone?: keyof typeof TONES;
  className?: string;
}

export function Money({ value, size = "md", tone = "text", className }: MoneyProps) {
  const { variant, symbol } = SIZES[size];

  if (!symbol) {
    return (
      <AppText variant={variant} tone={TONES[tone]} tabular className={className}>
        {formatMoney(value)}
      </AppText>
    );
  }

  return (
    <View
      accessible
      accessibilityLabel={formatMoney(value)}
      className={cx("flex-row items-start", className)}
    >
      <AppText variant={symbol} tone="muted">
        {CURRENCY_SYMBOL}
      </AppText>
      <AppText variant={variant} tone={TONES[tone]} tabular>
        {formatAmount(value)}
      </AppText>
    </View>
  );
}
