import { View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { IconButton } from "@/components/ui";
import { CameraHintChip } from "@/features/camera/components/CameraHintChip";
import { CameraScrim } from "@/features/camera/components/CameraScrim";
import { ShutterButton } from "@/features/camera/components/ShutterButton";

interface CameraBottomControlsProps {
  onCapturePhoto: () => void;
  onSelectFromGallery: () => void;
  isCameraReady: boolean;
  isCapturing: boolean;
}

export function CameraBottomControls({
  onCapturePhoto,
  onSelectFromGallery,
  isCameraReady,
  isCapturing,
}: CameraBottomControlsProps) {
  const { bottom } = useSafeAreaInsets();

  return (
    <View className="absolute bottom-0 left-0 right-0">
      <CameraScrim />
      <View style={{ paddingBottom: bottom + 24 }} className="items-center gap-5 px-5">
        {isCapturing ? (
          <CameraHintChip label="Capturing photo..." showDot />
        ) : (
          !isCameraReady && <CameraHintChip label="Camera initializing..." />
        )}
        <View className="w-full flex-row items-center justify-between">
          <IconButton
            variant="glass"
            size="xl"
            icon="images-outline"
            accessibilityLabel="Pick a photo"
            accessibilityHint="Choose a receipt photo from your gallery"
            disabled={isCapturing}
            onPress={onSelectFromGallery}
          />
          <ShutterButton
            isCameraReady={isCameraReady}
            isCapturing={isCapturing}
            onPress={onCapturePhoto}
          />
          {/* Balances the gallery button so the shutter stays centred. */}
          <View className="h-[52px] w-[52px]" />
        </View>
      </View>
    </View>
  );
}
