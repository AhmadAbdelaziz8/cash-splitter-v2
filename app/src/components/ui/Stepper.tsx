import { StyleSheet, View } from "react-native";
import { useColors } from "@/theme";
import { AppText } from "./AppText";
import { IconButton } from "./IconButton";

interface StepperProps {
  label: string;
  value: number;
  onChange: (value: number) => void;
  max?: number;
}

/** − 2 + in the same box as a text field. */
export function Stepper({ label, value, onChange, max = 99 }: StepperProps) {
  const colors = useColors();

  return (
    <View>
      <AppText variant="small">{label}</AppText>
      <View style={[styles.box, { borderColor: colors.outline }]}>
        <IconButton
          icon="minus"
          color="accent"
          accessibilityLabel={`${label}: one fewer`}
          onPress={() => onChange(Math.max(1, value - 1))}
        />
        <AppText variant="item" accessibilityLiveRegion="polite">
          {value}
        </AppText>
        <IconButton
          icon="plus"
          color="accent"
          accessibilityLabel={`${label}: one more`}
          onPress={() => onChange(Math.min(max, value + 1))}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  box: {
    minHeight: 56,
    marginTop: 6,
    paddingHorizontal: 4,
    borderWidth: 2,
    borderRadius: 14,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
});
