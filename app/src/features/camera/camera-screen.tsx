import { CameraView } from "expo-camera";
import { router, useIsFocused } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { ActivityIndicator, Linking, Pressable, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { AppText, IconButton, MessageScreen, Panel } from "@/components/ui";
import { useColors } from "@/theme";
import { useReceiptCamera } from "./use-receipt-camera";

export function CameraScreen() {
  const colors = useColors();
  const { top } = useSafeAreaInsets();
  // Unmounting on blur gives a fresh camera every time the screen comes back.
  const isFocused = useIsFocused();
  const { ref, ...camera } = useReceiptCamera();

  if (!camera.permission) {
    return <View style={[styles.fill, { backgroundColor: colors.background }]} />;
  }

  if (!camera.permission.granted) {
    const canAsk = camera.permission.canAskAgain;
    return (
      <MessageScreen
        icon="camera"
        title="Turn on the camera"
        message="Cash Splitter uses it to scan your receipt, and nothing else."
        primary={{
          label: canAsk ? "Allow the camera" : "Open settings",
          onPress: canAsk ? camera.requestPermission : () => Linking.openSettings(),
        }}
        secondary={{ label: "Choose a photo instead", onPress: camera.choosePhoto }}
        onBack={() => router.back()}
      />
    );
  }

  const busy = camera.isCapturing || !camera.isReady;

  return (
    <View style={[styles.fill, { backgroundColor: colors.panel }]}>
      {/* Only while focused: this screen stays mounted under the next one. */}
      {isFocused && <StatusBar style="light" />}
      <View style={styles.fill}>
        {isFocused && (
          <CameraView
            ref={ref}
            style={StyleSheet.absoluteFill}
            facing={camera.facing}
            autofocus="on"
            mode="picture"
            onCameraReady={camera.onReady}
            onMountError={camera.onMountError}
          />
        )}
        <View pointerEvents="none" style={[styles.frame, { top: top + 84 }]}>
          {CORNERS.map((corner, index) => (
            <View key={index} style={[styles.corner, { borderColor: colors.white }, corner]} />
          ))}
        </View>
        <View style={[styles.top, { paddingTop: top + 12 }]}>
          <IconButton solid icon="back" accessibilityLabel="Go back" onPress={() => router.back()} />
          <IconButton solid icon="flip" accessibilityLabel="Flip the camera" onPress={camera.flip} />
        </View>
      </View>
      <Panel>
        <AppText color="onPanel" center accessibilityLiveRegion="polite">
          {camera.isCapturing ? "Hold still…" : "Fit the whole receipt in the frame"}
        </AppText>
        <View style={styles.controls}>
          <IconButton icon="image" color="onPanel" accessibilityLabel="Choose a photo" onPress={camera.choosePhoto} />
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Take the photo"
            accessibilityState={{ disabled: busy, busy: camera.isCapturing }}
            disabled={busy}
            onPress={camera.capture}
            style={({ pressed }) => [
              styles.shutter,
              { borderColor: colors.white },
              pressed && styles.shutterPressed,
              busy && styles.shutterBusy,
            ]}
          >
            {camera.isCapturing ? (
              <ActivityIndicator color={colors.white} />
            ) : (
              <View style={[styles.shutterDisk, { backgroundColor: colors.white }]} />
            )}
          </Pressable>
          {/* Balances the photo button so the shutter stays centred. */}
          <View style={styles.spacer} />
        </View>
      </Panel>
    </View>
  );
}

const CORNERS = [
  { left: 0, top: 0, borderLeftWidth: 4, borderTopWidth: 4 },
  { right: 0, top: 0, borderRightWidth: 4, borderTopWidth: 4 },
  { left: 0, bottom: 0, borderLeftWidth: 4, borderBottomWidth: 4 },
  { right: 0, bottom: 0, borderRightWidth: 4, borderBottomWidth: 4 },
];

const styles = StyleSheet.create({
  fill: { flex: 1 },
  top: { flexDirection: "row", justifyContent: "space-between", paddingHorizontal: 20 },
  frame: { position: "absolute", left: 32, right: 32, bottom: 28 },
  corner: { position: "absolute", width: 34, height: 34 },
  controls: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 14,
    paddingHorizontal: 8,
  },
  shutter: {
    width: 84,
    height: 84,
    borderRadius: 42,
    borderWidth: 5,
    alignItems: "center",
    justifyContent: "center",
  },
  shutterDisk: { width: 62, height: 62, borderRadius: 31 },
  shutterPressed: { transform: [{ scale: 0.92 }] },
  shutterBusy: { opacity: 0.5 },
  spacer: { width: 44 },
});
