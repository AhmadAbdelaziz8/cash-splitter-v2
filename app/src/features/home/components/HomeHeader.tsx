import { Ionicons } from "@expo/vector-icons";
import { View } from "react-native";
import { AppText } from "@/components/ui";
import { useThemeColors } from "@/theme";

export function HomeHeader() {
  const colors = useThemeColors();

  return (
    <View>
      <View className="flex-row items-center gap-3">
        <View className="h-9 w-9 items-center justify-center rounded-tile-sm bg-brand">
          <Ionicons name="receipt" size={20} color={colors.cream} />
        </View>
        <AppText
          variant="display"
          accessibilityRole="header"
          numberOfLines={1}
          adjustsFontSizeToFit
          className="flex-1"
        >
          Cash Splitter
        </AppText>
      </View>
      <AppText tone="muted" className="mt-2">
        Split any bill in under a minute.
      </AppText>
    </View>
  );
}
