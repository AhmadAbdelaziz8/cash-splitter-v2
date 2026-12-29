import { Pressable, StyleSheet, type PressableProps } from "react-native";
import { useColors, type ColorName } from "@/theme";
import { Icon, type IconName } from "./Icon";

interface IconButtonProps extends Omit<PressableProps, "children" | "style"> {
  icon: IconName;
  /** Required: the button has no visible label. */
  accessibilityLabel: string;
  color?: ColorName;
  /** A dark round background, for use over the camera picture. */
  solid?: boolean;
}

export function IconButton({ icon, color = "text", solid = false, ...props }: IconButtonProps) {
  const colors = useColors();

  return (
    <Pressable
      accessibilityRole="button"
      hitSlop={6}
      style={({ pressed }) => [
        styles.base,
        solid && [styles.solid, { backgroundColor: colors.ink }],
        pressed && styles.pressed,
      ]}
      {...props}
    >
      <Icon name={icon} size={26} color={solid ? colors.white : colors[color]} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: { width: 44, height: 44, alignItems: "center", justifyContent: "center" },
  solid: { width: 52, height: 52, borderRadius: 26 },
  pressed: { opacity: 0.6 },
});
