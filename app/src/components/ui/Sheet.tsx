import type { ReactNode } from "react";
import { KeyboardAvoidingView, Modal, Platform, Pressable, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useColors } from "@/theme";
import { AppText } from "./AppText";
import { Button } from "./Button";
import { IconButton } from "./IconButton";

interface SheetProps {
  title: string;
  saveLabel: string;
  onClose: () => void;
  onSave: () => void;
  children: ReactNode;
  /** A quiet last action, such as removing the item. */
  onRemove?: () => void;
}

/** The one shell for every edit form. Mount it to open it, unmount it to close it. */
export function Sheet({ title, saveLabel, onClose, onSave, onRemove, children }: SheetProps) {
  const { bottom } = useSafeAreaInsets();
  const colors = useColors();

  return (
    <Modal transparent statusBarTranslucent navigationBarTranslucent animationType="fade" onRequestClose={onClose}>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={[styles.backdrop, { backgroundColor: colors.overlay }]}
      >
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Close without saving"
          onPress={onClose}
          style={StyleSheet.absoluteFill}
        />
        <View style={[styles.sheet, { backgroundColor: colors.surface, paddingBottom: bottom + 16 }]}>
          <View style={styles.header}>
            <AppText variant="heading" accessibilityRole="header" style={styles.title}>
              {title}
            </AppText>
            <IconButton icon="close" accessibilityLabel="Close" onPress={onClose} />
          </View>
          <View style={styles.fields}>{children}</View>
          <Button onPress={onSave}>{saveLabel}</Button>
          {onRemove && (
            <Button variant="dangerLink" onPress={onRemove}>
              Remove from the bill
            </Button>
          )}
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, justifyContent: "flex-end" },
  sheet: {
    width: "100%",
    maxWidth: 560,
    alignSelf: "center",
    padding: 20,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
  },
  header: { flexDirection: "row", alignItems: "center", marginRight: -9 },
  title: { flex: 1 },
  fields: { gap: 16, marginTop: 14, marginBottom: 24 },
});
