import { useState } from "react";
import { Alert, View } from "react-native";
import { AppText, Field, Sheet } from "@/components/ui";

interface ServiceEditModalProps {
  isVisible: boolean;
  currentService: number | null;
  onClose: () => void;
  onSave: (service: number | null) => void;
}

export function ServiceEditModal({
  isVisible,
  currentService,
  onClose,
  onSave,
}: ServiceEditModalProps) {
  const [serviceValueInput, setServiceValueInput] = useState("");

  // Refill the input each time the modal opens, without an effect.
  const [wasVisible, setWasVisible] = useState(false);
  if (isVisible !== wasVisible) {
    setWasVisible(isVisible);
    if (isVisible) {
      setServiceValueInput(currentService?.toString() ?? "");
    }
  }

  const handleSave = () => {
    const trimmedValue = serviceValueInput.trim().replace(",", ".");

    if (trimmedValue === "") {
      onSave(null);
      onClose();
      return;
    }

    const numericValue = parseFloat(trimmedValue);
    if (isNaN(numericValue) || numericValue < 0) {
      Alert.alert(
        "Check the amount",
        "Enter an amount of 0 or more, or leave it empty for none."
      );
      return;
    }

    onSave(numericValue);
    onClose();
  };

  return (
    <Sheet visible={isVisible} title="Edit service charge" onClose={onClose} onSave={handleSave}>
      <View>
        <Field
          label="Amount"
          prefix="$"
          numeric
          placeholder="e.g. 10.00"
          value={serviceValueInput}
          onChangeText={setServiceValueInput}
          autoFocus
        />
        <AppText variant="caption" tone="subtle" className="mt-2">
          Includes tips and delivery. Split equally. Leave empty for none.
        </AppText>
      </View>
    </Sheet>
  );
}
