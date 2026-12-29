import type { ReactNode } from "react";
import { StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useColors } from "@/theme";

interface ScreenProps {
  children: ReactNode;
  /** Full-width strip pinned to the bottom. */
  footer?: ReactNode;
}

/** Background, safe area and the same margins on every screen. */
export function Screen({ children, footer }: ScreenProps) {
  const { top, bottom } = useSafeAreaInsets();
  const colors = useColors();

  return (
    <View style={[styles.fill, { backgroundColor: colors.background }]}>
      <View
        style={[styles.fill, styles.body, { paddingTop: top + 12, paddingBottom: footer ? 0 : bottom }]}
      >
        {children}
      </View>
      {footer}
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  body: { width: "100%", maxWidth: 560, alignSelf: "center", paddingHorizontal: 20 },
});
