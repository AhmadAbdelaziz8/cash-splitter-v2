import { useState } from "react";
import { StyleSheet, View } from "react-native";
import { Field, Sheet, Stepper } from "@/components/ui";
import type { ReceiptItem } from "@/lib/receipt";
import { formatAmount, parseAmount } from "@/lib/utils/money";

interface ItemSheetProps {
  /** Null to add a new item. */
  item: ReceiptItem | null;
  onClose: () => void;
  onSave: (values: Omit<ReceiptItem, "id">) => void;
  onRemove: (id: string) => void;
}

export function ItemSheet({ item, onClose, onSave, onRemove }: ItemSheetProps) {
  const [name, setName] = useState(item?.name ?? "");
  const [price, setPrice] = useState(item ? formatAmount(item.price) : "");
  const [quantity, setQuantity] = useState(item?.quantity ?? 1);
  const [showErrors, setShowErrors] = useState(false);

  const amount = parseAmount(price);
  const nameError = name.trim() === "" ? "Give it a name" : undefined;
  const priceError = amount === null || Number.isNaN(amount) ? "Add a price, like 4.50" : undefined;

  const save = () => {
    if (nameError || priceError || amount === null) {
      setShowErrors(true);
      return;
    }
    onSave({ name: name.trim(), price: amount, quantity });
    onClose();
  };

  return (
    <Sheet
      title={item ? "Fix this item" : "Add an item"}
      saveLabel={item ? "Save item" : "Add item"}
      onClose={onClose}
      onSave={save}
      onRemove={
        item
          ? () => {
              onRemove(item.id);
              onClose();
            }
          : undefined
      }
    >
      <Field
        label="Item"
        placeholder="Coffee"
        value={name}
        onChangeText={setName}
        autoFocus={!item}
        autoCorrect={false}
        maxLength={80}
        error={showErrors ? nameError : undefined}
      />
      <View style={styles.row}>
        <View style={styles.column}>
          <Field
            label="Price each"
            placeholder="0.00"
            keyboardType="decimal-pad"
            value={price}
            onChangeText={setPrice}
            error={showErrors ? priceError : undefined}
          />
        </View>
        <View style={styles.column}>
          <Stepper label="How many" value={quantity} onChange={setQuantity} />
        </View>
      </View>
    </Sheet>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", gap: 12 },
  column: { flex: 1 },
});
