import { Ionicons } from "@expo/vector-icons";
import { View } from "react-native";
import { AppText } from "@/components/ui";
import { useThemeColors } from "@/theme";

/** The share URL on one line, shortened in the middle so both ends stay readable. */
export function LinkCard({ link }: { link: string }) {
  const colors = useThemeColors();

  return (
    <View className="h-14 w-full flex-row items-center gap-3 rounded-md bg-surface-muted px-4">
      <Ionicons name="link-outline" size={18} color={colors["text-subtle"]} />
      <AppText
        variant="caption"
        numberOfLines={1}
        ellipsizeMode="middle"
        selectable
        className="flex-1"
      >
        {link}
      </AppText>
    </View>
  );
}
