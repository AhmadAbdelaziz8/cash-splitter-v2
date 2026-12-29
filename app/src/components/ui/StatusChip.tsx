import { Ionicons } from "@expo/vector-icons";
import { View } from "react-native";
import { cx } from "@/lib/utils/cx";
import { useThemeColors } from "@/theme";
import { AppText } from "./AppText";
import { TONES, type Tone } from "./tones";
import type { IconName } from "./types";

export interface StatusChipProps {
  children: string;
  tone?: Exclude<Tone, "solid">;
  icon?: IconName;
  className?: string;
}

export function StatusChip({ children, tone = "neutral", icon, className }: StatusChipProps) {
  const colors = useThemeColors();
  const { surface, icon: iconColor, text } = TONES[tone];

  return (
    <View
      className={cx(
        "flex-row items-center gap-1.5 self-start rounded-full px-3 py-1.5",
        surface,
        className
      )}
    >
      {icon && <Ionicons name={icon} size={14} color={colors[iconColor]} />}
      <AppText variant="caption" weight="bold" tone={text}>
        {children}
      </AppText>
    </View>
  );
}
