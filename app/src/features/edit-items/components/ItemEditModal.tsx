import { useState } from "react";
import { Alert, View } from "react-native";
import { Field, Sheet } from "@/components/ui";
import type { ReceiptItem } from "@/lib/receipt";

interface ItemEditModalProps {
  isVisible: boolean;
  onClose: () => void;
  onSave: (
    itemData: { name: string; price: number; quantity: number },
    id?: string
  ) => void;
  item: ReceiptItem | null;
}

export function ItemEditModal({ isVisible, onClose, onSave, item }: ItemEditModalProps) {
  const [name, setName] = useState("");
  const [price, setPrice] = useState("");
  const [quantity, setQuantity] = useState("1");

  // Refill the form each time the modal opens (or switches item) without an effect.
  const openKey = isVisible ? (item?.id ?? "new") : null;
  const [lastOpenKey, setLastOpenKey] = useState<string | null>(null);
  if (openKey !== lastOpenKey) {
    setLastOpenKey(openKey);
    if (openKey !== null) {
      setName(item?.name ?? "");
      setPrice(item ? item.price.toString() : "");
      setQuantity(item ? item.quantity.toString() : "1");
    }
  }

  const handleSave = () => {
    const numericPrice = parseFloat(price.replace(",", "."));
    const numericQuantity = parseInt(quantity, 10);

    if (
      !name.trim() ||
      isNaN(numericPrice) ||
      numericPrice < 0 ||
      isNaN(numericQuantity) ||
      numericQuantity <= 0
    ) {
      Alert.alert(
        "Check this item",
        "Add a name, a price of 0 or more, and a quantity of at least 1."
      );
      return;
    }
    onSave(
      { name: name.trim(), price: numericPrice, quantity: numericQuantity },
      item?.id
    );
    onClose();
  };

  return (
    <Sheet
      visible={isVisible}
      title={item ? "Edit item" : "Add item"}
      onClose={onClose}
      onSave={handleSave}
    >
      <Field
        label="Item"
        placeholder="e.g. Coffee"
        value={name}
        onChangeText={setName}
        autoCorrect={false}
      />
      <View className="flex-row gap-3">
        <Field
          label="Price"
          prefix="$"
          numeric
          placeholder="0.00"
          value={price}
          onChangeText={setPrice}
          className="flex-[1.4]"
        />
        <Field
          label="Quantity"
          numeric
          keyboardType="number-pad"
          placeholder="1"
          value={quantity}
          onChangeText={setQuantity}
          className="flex-1"
        />
      </View>
    </Sheet>
  );
}
