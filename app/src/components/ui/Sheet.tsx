import type { ReactNode } from "react";
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  useWindowDimensions,
  View,
} from "react-native";
import Animated, { SlideInDown } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { cx } from "@/lib/utils/cx";
import { MOTION, useShadow } from "@/theme";
import { AppText } from "./AppText";
import { Button } from "./Button";
import { IconButton } from "./IconButton";

/** From this width the sheet becomes a centred card. */
const WIDE_BREAKPOINT = 600;

const slideUp = SlideInDown.springify().damping(MOTION.sheetSpring.damping);

export interface SheetProps {
  visible: boolean;
  title: string;
  onClose: () => void;
  onSave: () => void;
  /** The fields. */
  children: ReactNode;
}

/** The one shell for every edit modal: title, fields, Cancel and Save. */
export function Sheet({ visible, title, onClose, onSave, children }: SheetProps) {
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const shadow = useShadow("sheet");
  const wide = width >= WIDE_BREAKPOINT;

  return (
    <Modal
      transparent
      statusBarTranslucent
      animationType="fade"
      visible={visible}
      onRequestClose={onClose}
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        className={cx("flex-1", wide ? "justify-center px-5" : "justify-end")}
      >
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Close"
          onPress={onClose}
          className="absolute inset-0 bg-overlay/55"
        />
        <Animated.View entering={wide ? undefined : slideUp}>
          <View
            style={[shadow, !wide && { paddingBottom: insets.bottom + 16 }]}
            className={cx(
              "w-full self-center bg-surface-raised p-6",
              wide ? "max-w-[420px] rounded-xl" : "rounded-t-xl"
            )}
          >
            {!wide && (
              <View className="mb-4 h-1 w-9 self-center rounded-full bg-border-strong" />
            )}
            <View className="mb-5 flex-row items-center justify-between gap-3">
              <AppText variant="title" className="flex-1">
                {title}
              </AppText>
              <IconButton icon="close" accessibilityLabel="Close" onPress={onClose} />
            </View>
            <View className="gap-4">{children}</View>
            <View className="mt-6 flex-row gap-3">
              <Button variant="secondary" className="flex-1" onPress={onClose}>
                Cancel
              </Button>
              <Button className="flex-[1.4]" onPress={onSave}>
                Save
              </Button>
            </View>
          </View>
        </Animated.View>
      </KeyboardAvoidingView>
    </Modal>
  );
}
