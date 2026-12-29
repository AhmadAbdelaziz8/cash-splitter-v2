import { CameraView } from "expo-camera";
import { router, useIsFocused } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { ActivityIndicator, StyleSheet, View } from "react-native";
import { CameraBottomControls } from "@/features/camera/components/CameraBottomControls";
import { CameraTopControls } from "@/features/camera/components/CameraTopControls";
import { PermissionRequestView } from "@/features/camera/components/PermissionRequestView";
import { useCameraLogic } from "@/features/camera/hooks/use-camera-logic";
import { useThemeColors } from "@/theme";

export function CameraScreen() {
  const colors = useThemeColors();
  // Unmounting on blur gives a fresh camera every time the screen comes back.
  const isFocused = useIsFocused();

  const {
    cameraRef,
    facing,
    permission,
    isCameraReady,
    isCapturing,
    requestCameraPermission,
    handleCameraReady,
    toggleCameraFacing,
    handleCapturePhoto,
    handleSelectFromGallery,
    handleCameraMountError,
  } = useCameraLogic();

  if (!permission) {
    return (
      <View className="flex-1 items-center justify-center bg-background">
        <ActivityIndicator
          size="large"
          color={colors.primary}
          accessibilityLabel="Loading camera permissions..."
        />
      </View>
    );
  }

  if (!permission.granted) {
    return <PermissionRequestView requestPermission={requestCameraPermission} />;
  }

  return (
    <View className="flex-1 bg-black">
      {/* Only while focused: the screen stays mounted under the preview, which follows the theme. */}
      {isFocused && <StatusBar style="light" />}
      {isFocused && (
        <CameraView
          ref={cameraRef}
          style={StyleSheet.absoluteFill}
          facing={facing}
          onCameraReady={handleCameraReady}
          autofocus="on"
          onMountError={handleCameraMountError}
          animateShutter
          enableTorch={false}
          flash="off"
          mode="picture"
        />
      )}

      <CameraTopControls onBack={() => router.back()} onToggleFacing={toggleCameraFacing} />

      <CameraBottomControls
        onCapturePhoto={handleCapturePhoto}
        onSelectFromGallery={handleSelectFromGallery}
        isCameraReady={isCameraReady}
        isCapturing={isCapturing}
      />
    </View>
  );
}
