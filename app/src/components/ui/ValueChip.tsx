import { Ionicons } from "@expo/vector-icons";
import { View } from "react-native";
import { useThemeColors } from "@/theme";
import { Money } from "./Money";
import { PressableScale } from "./PressableScale";

export interface ValueChipProps {
  value: number;
  onPress: () => void;
  /** For example "Edit tax". */
  accessibilityLabel: string;
}

/** An editable amount in the totals sheet. */
export function ValueChip({ value, onPress, accessibilityLabel }: ValueChipProps) {
  const colors = useThemeColors();

  return (
    <PressableScale
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      hitSlop={8}
      onPress={onPress}
    >
      <View className="flex-row items-center gap-1.5 rounded-sm bg-primary-soft px-2.5 py-1.5">
        <Money value={value} size="sm" />
        <Ionicons name="pencil" size={14} color={colors.primary} />
      </View>
    </PressableScale>
  );
}
