import { useState } from "react";
import { Field, Sheet } from "@/components/ui";
import { parseAmount } from "@/lib/utils/money";

interface AmountSheetProps {
  title: string;
  label: string;
  hint: string;
  initial: string;
  max?: number;
  onClose: () => void;
  /** Null when the field was left empty. */
  onSave: (value: number | null) => void;
}

/** One number: the tax rate or the service charge. */
export function AmountSheet({ title, label, hint, initial, max, onClose, onSave }: AmountSheetProps) {
  const [text, setText] = useState(initial);
  const [error, setError] = useState<string>();

  const save = () => {
    const value = parseAmount(text);
    if (value !== null && (Number.isNaN(value) || (max !== undefined && value > max))) {
      setError(max === undefined ? "Use a number, like 10.00" : `Use a number from 0 to ${max}`);
      return;
    }
    onSave(value === 0 ? null : value);
    onClose();
  };

  return (
    <Sheet title={title} saveLabel="Save" onClose={onClose} onSave={save}>
      <Field
        autoFocus
        label={label}
        placeholder="0"
        keyboardType="decimal-pad"
        value={text}
        onChangeText={(value) => {
          setText(value);
          setError(undefined);
        }}
        hint={hint}
        error={error}
      />
    </Sheet>
  );
}
