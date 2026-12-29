import { router } from "expo-router";
import { View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { AppText, IconButton } from "@/components/ui";

interface EditItemsHeaderProps {
  itemCount: number;
  onAdd: () => void;
}

/** Back, title with the item count, and add. Sits straight on the background, no bar. */
export function EditItemsHeader({ itemCount, onAdd }: EditItemsHeaderProps) {
  const { top } = useSafeAreaInsets();

  return (
    <View
      style={{ paddingTop: top + 8 }}
      className="flex-row items-center gap-3 px-5 pb-3"
    >
      <IconButton
        icon="back"
        accessibilityLabel="Go back"
        onPress={() => router.back()}
      />
      <View className="flex-1 items-center">
        <AppText variant="title" numberOfLines={1}>
          Your items
        </AppText>
        <AppText variant="caption" tone="subtle" tabular>
          {`${itemCount} ${itemCount === 1 ? "item" : "items"}`}
        </AppText>
      </View>
      <IconButton
        icon="plus"
        variant="tinted"
        accessibilityLabel="Add item"
        onPress={onAdd}
      />
    </View>
  );
}
