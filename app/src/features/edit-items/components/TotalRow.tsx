import { View } from "react-native";
import { AppText, Money, ValueChip } from "@/components/ui";

interface TotalRowProps {
  label: string;
  value: number;
  /** Makes the value an editable chip. */
  edit?: { onPress: () => void; accessibilityLabel: string };
}

/** A breakdown line in the totals sheet: label left, amount right. */
export function TotalRow({ label, value, edit }: TotalRowProps) {
  return (
    <View className="h-9 flex-row items-center justify-between gap-3">
      <AppText variant="callout" tone="muted" numberOfLines={1} className="flex-1">
        {label}
      </AppText>
      {edit ? (
        <ValueChip value={value} {...edit} />
      ) : (
        <Money value={value} size="sm" />
      )}
    </View>
  );
}
