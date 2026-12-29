import { ActivityIndicator, Pressable, StyleSheet, type PressableProps } from "react-native";
import { useColors } from "@/theme";
import { AppText } from "./AppText";
import { Icon, type IconName } from "./Icon";

/** Filled sits on the background, onPanel on the dark strip, the links have no box. */
const VARIANTS = {
  filled: { box: "button", ink: "onButton" },
  onPanel: { box: "white", ink: "ink" },
  link: { box: null, ink: "text" },
  linkOnPanel: { box: null, ink: "onPanel" },
  dangerLink: { box: null, ink: "danger" },
} as const;

export interface ButtonProps extends Omit<PressableProps, "children" | "style"> {
  children: string;
  variant?: keyof typeof VARIANTS;
  icon?: IconName;
  loading?: boolean;
}

export function Button({
  children,
  variant = "filled",
  icon,
  loading = false,
  disabled = false,
  ...props
}: ButtonProps) {
  const colors = useColors();
  const { box, ink } = VARIANTS[variant];

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: !!disabled, busy: loading }}
      disabled={disabled || loading}
      style={({ pressed }) => [
        styles.base,
        box ? [styles.filled, { backgroundColor: colors[box] }] : styles.link,
        pressed && styles.pressed,
        disabled && styles.disabled,
      ]}
      {...props}
    >
      {loading ? (
        <ActivityIndicator color={colors[ink]} />
      ) : (
        icon && <Icon name={icon} color={colors[ink]} />
      )}
      <AppText variant={box ? "label" : "link"} color={ink} numberOfLines={1}>
        {children}
      </AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 10 },
  filled: { minHeight: 62, borderRadius: 18, paddingHorizontal: 24 },
  link: { minHeight: 48, paddingHorizontal: 12 },
  pressed: { transform: [{ scale: 0.97 }] },
  disabled: { opacity: 0.45 },
});
