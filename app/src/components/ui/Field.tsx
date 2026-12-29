import { useState } from "react";
import { TextInput, View, type TextInputProps } from "react-native";
import { cx } from "@/lib/utils/cx";
import { useThemeColors } from "@/theme";
import { AppText } from "./AppText";

export interface FieldProps extends Omit<TextInputProps, "className"> {
  label: string;
  /** Adornment before the value, such as "$". */
  prefix?: string;
  /** Adornment after the value, such as "%". */
  suffix?: string;
  /** Decimal keyboard, right-aligned tabular digits. */
  numeric?: boolean;
  error?: string;
  className?: string;
}

export function Field({
  label,
  prefix,
  suffix,
  numeric = false,
  error,
  className,
  onFocus,
  onBlur,
  ...inputProps
}: FieldProps) {
  const colors = useThemeColors();
  const [focused, setFocused] = useState(false);

  const frame = error
    ? "border-2 border-danger bg-surface-muted"
    : focused
      ? "border-2 border-primary bg-surface-raised"
      : "border-control border-border-strong bg-surface-muted";

  return (
    <View className={className}>
      <AppText variant="caption" weight="semibold" tone="muted" className="mb-2">
        {label}
      </AppText>
      <View className={cx("h-[52px] flex-row items-center gap-2 rounded-field px-4", frame)}>
        {prefix && (
          <AppText variant="body-medium" tone="subtle">
            {prefix}
          </AppText>
        )}
        <TextInput
          accessibilityLabel={label}
          placeholderTextColor={colors["text-subtle"]}
          selectionColor={colors.primary}
          keyboardType={numeric ? "decimal-pad" : undefined}
          textAlign={numeric ? "right" : undefined}
          className="h-full flex-1 font-sans-medium text-body-medium text-text outline-none"
          style={numeric && { fontVariant: ["tabular-nums"] }}
          onFocus={(event) => {
            setFocused(true);
            onFocus?.(event);
          }}
          onBlur={(event) => {
            setFocused(false);
            onBlur?.(event);
          }}
          {...inputProps}
        />
        {suffix && (
          <AppText variant="body-medium" tone="subtle">
            {suffix}
          </AppText>
        )}
      </View>
      {error && (
        <AppText variant="caption" tone="danger" className="mt-1.5">
          {error}
        </AppText>
      )}
    </View>
  );
}
