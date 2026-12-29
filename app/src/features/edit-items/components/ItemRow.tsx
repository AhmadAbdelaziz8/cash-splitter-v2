import { Pressable, View } from "react-native";
import { AppText, IconButton, Money } from "@/components/ui";
import type { ReceiptItem } from "@/lib/receipt";
import { cx } from "@/lib/utils/cx";
import { formatMoney } from "@/lib/utils/money";

interface ItemRowProps {
  item: ReceiptItem;
  onEdit: (item: ReceiptItem) => void;
  onDelete: (id: string) => void;
}

/** One line of the receipt card: tap to edit, trash to remove. */
export function ItemRow({ item, onEdit, onDelete }: ItemRowProps) {
  const { name, price, quantity } = item;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Edit ${name}`}
      onPress={() => onEdit(item)}
    >
      {({ pressed }) => (
        <View
          className={cx(
            "min-h-16 flex-row items-center gap-3 px-4 py-3.5",
            pressed && "bg-surface-muted"
          )}
        >
          <View className="h-8 w-8 items-center justify-center rounded-xs bg-surface-muted">
            <AppText variant="caption" weight="bold" tone="muted" tabular>
              {`${quantity}×`}
            </AppText>
          </View>
          <View className="flex-1">
            <AppText variant="body-medium" numberOfLines={2}>
              {name}
            </AppText>
            {quantity > 1 && (
              <AppText variant="caption" tone="subtle" tabular>
                {`${quantity} × ${formatMoney(price)}`}
              </AppText>
            )}
          </View>
          <Money value={price * quantity} />
          <IconButton
            icon="trash-outline"
            variant="quiet"
            accessibilityLabel={`Delete ${name}`}
            onPress={() => onDelete(item.id)}
          />
        </View>
      )}
    </Pressable>
  );
}
