import { Icon } from "./icons";
import { View } from "react-native";
import { cx } from "@/lib/utils/cx";
import { useThemeColors, type ThemeColor } from "@/theme";
import { PressableScale, type PressableScaleProps } from "./PressableScale";
import type { IconName } from "./icons";

type IconColor = ThemeColor | "white";

const VARIANTS = {
  neutral: {
    rest: "border border-border bg-surface-raised",
    pressed: "border border-border bg-surface-muted",
    icon: "text-muted",
    pressedIcon: "text-muted",
    size: "md",
  },
  tinted: {
    rest: "bg-primary-soft",
    pressed: "bg-primary-soft",
    icon: "primary",
    pressedIcon: "primary",
    size: "md",
  },
  /** Row trash: invisible until pressed. */
  quiet: {
    rest: "bg-transparent",
    pressed: "bg-danger-soft",
    icon: "text-subtle",
    pressedIcon: "danger",
    size: "md",
  },
  /** Camera only, over the live preview. */
  glass: {
    rest: "bg-black/45",
    pressed: "bg-black/55",
    icon: "white",
    pressedIcon: "white",
    size: "lg",
  },
} as const satisfies Record<
  string,
  {
    rest: string;
    pressed: string;
    icon: IconColor;
    pressedIcon: IconColor;
    size: string;
  }
>;

const SIZES = {
  md: { box: "h-11 w-11", icon: 20 },
  lg: { box: "h-12 w-12", icon: 24 },
  xl: { box: "h-[52px] w-[52px]", icon: 24 },
} as const;

export interface IconButtonProps extends Omit<PressableScaleProps, "children"> {
  icon: IconName;
  /** Required: the button has no visible label. */
  accessibilityLabel: string;
  variant?: keyof typeof VARIANTS;
  /** Defaults to 44 (md), or 48 (lg) for glass. */
  size?: keyof typeof SIZES;
}

export function IconButton({
  icon,
  variant = "neutral",
  size,
  ...props
}: IconButtonProps) {
  const colors = useThemeColors();
  const look = VARIANTS[variant];
  const { box, icon: iconSize } = SIZES[size ?? look.size];
  const resolve = (color: IconColor) =>
    color === "white" ? "white" : colors[color];

  return (
    <PressableScale accessibilityRole="button" hitSlop={4} {...props}>
      {({ pressed }) => (
        <View
          className={cx(
            "items-center justify-center rounded-full",
            box,
            pressed ? look.pressed : look.rest,
          )}
        >
          <Icon
            name={icon}
            size={iconSize}
            color={resolve(pressed ? look.pressedIcon : look.icon)}
          />
        </View>
      )}
    </PressableScale>
  );
}
