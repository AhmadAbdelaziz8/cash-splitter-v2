import { useState } from "react";
import { StyleSheet, TextInput, View, type TextInputProps } from "react-native";
import { FONTS, useColors } from "@/theme";
import { AppText } from "./AppText";

interface FieldProps extends Omit<TextInputProps, "style"> {
  label: string;
  error?: string;
  hint?: string;
}

export function Field({ label, error, hint, ...input }: FieldProps) {
  const colors = useColors();
  const [focused, setFocused] = useState(false);
  const note = error ?? hint;

  return (
    <View>
      <AppText variant="small">{label}</AppText>
      <TextInput
        accessibilityLabel={label}
        placeholderTextColor={colors.textMuted}
        selectionColor={colors.accent}
        maxFontSizeMultiplier={1.6}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        style={[
          styles.input,
          {
            color: colors.text,
            borderColor: error ? colors.danger : focused ? colors.accent : colors.outline,
          },
        ]}
        {...input}
      />
      {note && (
        <AppText
          variant="small"
          color={error ? "danger" : "textMuted"}
          accessibilityLiveRegion={error ? "polite" : "none"}
          style={styles.note}
        >
          {note}
        </AppText>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  input: {
    minHeight: 56,
    marginTop: 6,
    paddingHorizontal: 14,
    borderWidth: 2,
    borderRadius: 14,
    fontFamily: FONTS.bold,
    fontSize: 19,
    fontVariant: ["tabular-nums"],
  },
  note: { marginTop: 8 },
});
