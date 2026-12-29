import { StyleSheet, View } from "react-native";

/** Hairline between rows of a flush card, inset 16 from the left. */
export function RowDivider() {
  return <View style={styles.hairline} className="ml-4 bg-border" />;
}

const styles = StyleSheet.create({
  hairline: { height: StyleSheet.hairlineWidth },
});
