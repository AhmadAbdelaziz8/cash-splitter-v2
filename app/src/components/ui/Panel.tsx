import type { PropsWithChildren } from "react";
import { StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useColors } from "@/theme";

/** The dark strip that holds the main action at the bottom of a screen. */
export function Panel({ children }: PropsWithChildren) {
  const { bottom } = useSafeAreaInsets();
  const colors = useColors();

  return (
    <View style={{ backgroundColor: colors.panel, paddingBottom: bottom + 16 }}>
      <View style={styles.inner}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  inner: { width: "100%", maxWidth: 560, alignSelf: "center", paddingHorizontal: 20, paddingTop: 20 },
});
