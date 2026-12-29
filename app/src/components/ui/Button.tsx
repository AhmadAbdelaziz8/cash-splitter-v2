import { Ionicons } from "@expo/vector-icons";
import { ActivityIndicator, View } from "react-native";
import { cx } from "@/lib/utils/cx";
import { useShadow, useThemeColors } from "@/theme";
import { AppText } from "./AppText";
import { PressableScale, type PressableScaleProps } from "./PressableScale";
import type { IconName } from "./types";

const OUTLINE = "border-control border-border-strong";

const VARIANTS = {
  primary: {
    rest: "bg-primary",
    pressed: "bg-primary-pressed",
    text: "primary-foreground",
    icon: "primary-foreground",
  },
  secondary: {
    rest: `${OUTLINE} bg-surface-raised`,
    pressed: `${OUTLINE} bg-surface-muted`,
    text: "text",
    icon: "text",
  },
  ghost: {
    rest: "bg-transparent",
    pressed: "bg-primary-soft",
    text: "primary",
    icon: "primary",
  },
  destructive: {
    rest: "bg-danger",
    pressed: "bg-danger",
    text: "danger-foreground",
    icon: "danger-foreground",
  },
} as const;

/** Disabled never uses opacity. */
const DISABLED = {
  rest: "bg-surface-muted",
  pressed: "bg-surface-muted",
  text: "subtle",
  icon: "text-subtle",
} as const;

const SIZES = {
  md: { height: "h-12", label: "label" },
  lg: { height: "h-14", label: "label-lg" },
} as const;

export type ButtonVariant = keyof typeof VARIANTS;

export interface ButtonProps extends Omit<PressableScaleProps, "children"> {
  /** The label. */
  children: string;
  variant?: ButtonVariant;
  size?: keyof typeof SIZES;
  /** Leading Ionicon. */
  icon?: IconName;
  loading?: boolean;
  /** Label shown while loading. */
  loadingText?: string;
  fullWidth?: boolean;
  /** Adds the `pop` shadow: the one elevated primary CTA per screen. */
  elevated?: boolean;
}

export function Button({
  children,
  variant = "primary",
  size = "md",
  icon,
  loading = false,
  loadingText,
  fullWidth = false,
  elevated = false,
  disabled = false,
  className,
  ...props
}: ButtonProps) {
  const colors = useThemeColors();
  const popShadow = useShadow("pop");
  const look = disabled ? DISABLED : VARIANTS[variant];
  const iconColor = colors[look.icon];
  const { height, label } = SIZES[size];

  return (
    <PressableScale
      accessibilityRole="button"
      accessibilityState={{ disabled, busy: loading }}
      disabled={disabled || loading}
      className={cx(fullWidth && "self-stretch", className)}
      {...props}
    >
      {({ pressed }) => (
        <View
          style={elevated && !disabled ? popShadow : undefined}
          className={cx(
            "flex-row items-center justify-center gap-2 rounded-full px-6",
            height,
            pressed ? look.pressed : look.rest
          )}
        >
          {loading ? (
            <ActivityIndicator size="small" color={iconColor} />
          ) : (
            icon && <Ionicons name={icon} size={20} color={iconColor} />
          )}
          <AppText variant={label} tone={look.text} numberOfLines={1}>
            {loading && loadingText ? loadingText : children}
          </AppText>
        </View>
      )}
    </PressableScale>
  );
}
