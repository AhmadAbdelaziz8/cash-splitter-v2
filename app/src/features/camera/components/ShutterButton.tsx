import { ActivityIndicator, View } from "react-native";
import { PressableScale } from "@/components/ui";
import { cx } from "@/lib/utils/cx";
import { MOTION } from "@/theme";

interface ShutterButtonProps {
  isCameraReady: boolean;
  isCapturing: boolean;
  onPress: () => void;
}

/** Cream ring around a brand disk; the disk shrinks behind a spinner while capturing. */
export function ShutterButton({ isCameraReady, isCapturing, onPress }: ShutterButtonProps) {
  const accessibilityLabel = !isCameraReady
    ? "Camera not ready"
    : isCapturing
      ? "Taking photo…"
      : "Take photo";

  return (
    <PressableScale
      scaleTo={MOTION.shutterPressScale}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityHint="Take a photo of your receipt"
      accessibilityState={{ busy: isCapturing }}
      disabled={!isCameraReady || isCapturing}
      onPress={onPress}
    >
      <View
        className={cx(
          "h-20 w-20 items-center justify-center rounded-full border-4",
          isCameraReady ? "border-cream" : "border-cream/40"
        )}
      >
        <View
          className={cx(
            "rounded-full",
            isCapturing ? "h-7 w-7" : "h-[62px] w-[62px]",
            isCameraReady ? "bg-brand" : "bg-brand/40"
          )}
        />
        {isCapturing && <ActivityIndicator color="white" className="absolute" />}
      </View>
    </PressableScale>
  );
}
