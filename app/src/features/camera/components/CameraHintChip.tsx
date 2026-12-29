import { View } from "react-native";
import { AppText } from "@/components/ui";

interface CameraHintChipProps {
  label: string;
  /** Brand dot shown while a photo is being taken. */
  showDot?: boolean;
}

export function CameraHintChip({ label, showDot = false }: CameraHintChipProps) {
  return (
    <View
      accessibilityLiveRegion="polite"
      className="flex-row items-center gap-2 rounded-full bg-black/55 px-3 py-1.5"
    >
      {showDot && <View className="h-1.5 w-1.5 rounded-full bg-brand" />}
      <AppText variant="caption" tone="white">
        {label}
      </AppText>
    </View>
  );
}
