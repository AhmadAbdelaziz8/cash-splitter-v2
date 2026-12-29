import { Ionicons } from "@expo/vector-icons";
import type { ReactNode } from "react";
import { View } from "react-native";
import { cx } from "@/lib/utils/cx";
import { useThemeColors } from "@/theme";
import { TONES, type Tone } from "./tones";
import type { IconName } from "./types";

const SIZES = {
  md: { box: "h-11 w-11 rounded-tile", icon: 22 },
  lg: { box: "h-[88px] w-[88px] rounded-tile-lg", icon: 40 },
} as const;

export interface IconTileProps {
  icon: IconName;
  tone?: Tone;
  size?: keyof typeof SIZES;
  /** -6deg receipt tilt: only the hero tile and the empty-state tile. */
  tilt?: boolean;
  className?: string;
  /** Overlays drawn inside the tile, such as the loading scan line. */
  children?: ReactNode;
}

/** A squircle with a centred icon. */
export function IconTile({
  icon,
  tone = "primary",
  size = "md",
  tilt = false,
  className,
  children,
}: IconTileProps) {
  const colors = useThemeColors();
  const { surface, icon: iconColor } = TONES[tone];
  const { box, icon: iconSize } = SIZES[size];

  return (
    <View
      className={cx(
        "items-center justify-center",
        box,
        surface,
        tilt && "-rotate-6",
        className
      )}
    >
      <Ionicons name={icon} size={iconSize} color={colors[iconColor]} />
      {children}
    </View>
  );
}
