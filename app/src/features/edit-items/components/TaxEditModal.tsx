import { useState } from "react";
import { Alert, View } from "react-native";
import { AppText, Field, Sheet } from "@/components/ui";

/** Pre-filled when the receipt had no tax. */
const DEFAULT_TAX_PERCENT = "14";

interface TaxEditModalProps {
  isVisible: boolean;
  currentTax: string | null;
  onClose: () => void;
  onSave: (tax: string | null) => void;
}

export function TaxEditModal({ isVisible, currentTax, onClose, onSave }: TaxEditModalProps) {
  const [taxInput, setTaxInput] = useState("");

  // Refill the input each time the modal opens, without an effect.
  const [wasVisible, setWasVisible] = useState(false);
  if (isVisible !== wasVisible) {
    setWasVisible(isVisible);
    if (isVisible) {
      setTaxInput(
        currentTax?.includes("%") ? currentTax.replace("%", "").trim() : DEFAULT_TAX_PERCENT
      );
    }
  }

  const handleSave = () => {
    const trimmedTax = taxInput.trim().replace(",", ".");

    if (trimmedTax === "") {
      onSave(null);
      onClose();
      return;
    }

    const numericTax = parseFloat(trimmedTax);
    if (isNaN(numericTax) || numericTax < 0) {
      Alert.alert(
        "Check the tax",
        "Enter a percentage of 0 or more, or leave it empty for no tax."
      );
      return;
    }

    onSave(`${numericTax}%`);
    onClose();
  };

  return (
    <Sheet visible={isVisible} title="Edit tax" onClose={onClose} onSave={handleSave}>
      <View>
        <Field
          label="Tax rate"
          suffix="%"
          numeric
          placeholder="e.g. 14"
          value={taxInput}
          onChangeText={setTaxInput}
          autoFocus
        />
        <AppText variant="caption" tone="subtle" className="mt-2">
          Leave empty for no tax.
        </AppText>
      </View>
    </Sheet>
  );
}
