import { useEffect, useRef, useState } from "react";
import { Alert, Linking } from "react-native";
import {
  CameraView,
  useCameraPermissions,
  CameraType,
  CameraMountError,
} from "expo-camera";
import * as ImagePicker from "expo-image-picker";
import { router } from "expo-router";
import { ErrorType, logError } from "@/lib/utils/error-utils";
import { storeReceiptImage } from "@/lib/utils/file-utils";

interface UseCameraLogicResult {
  cameraRef: React.RefObject<CameraView | null>;
  facing: CameraType;
  permission: ReturnType<typeof useCameraPermissions>[0];
  isCameraReady: boolean;
  isCapturing: boolean;
  requestCameraPermission: () => Promise<void>;
  handleCameraReady: () => void;
  toggleCameraFacing: () => void;
  handleCapturePhoto: () => Promise<void>;
  handleSelectFromGallery: () => Promise<void>;
  handleCameraMountError: (error: CameraMountError) => void;
}

async function openPreview(photoUri: string) {
  router.push({ pathname: "/preview", params: { imageUri: await storeReceiptImage(photoUri) } });
}

const logPermissionError = (error: unknown) =>
  logError(ErrorType.PERMISSION, "Error requesting camera permission", error);

export function useCameraLogic(): UseCameraLogicResult {
  const cameraRef = useRef<CameraView>(null);
  const [facing, setFacing] = useState<CameraType>("back");
  const [permission, requestPermission] = useCameraPermissions();
  const [isCameraReady, setIsCameraReady] = useState(false);
  const [isCapturing, setIsCapturing] = useState(false);
  const isCapturingRef = useRef(false);

  const setCapturing = (value: boolean) => {
    isCapturingRef.current = value;
    setIsCapturing(value);
  };

  const requestCameraPermission = async () => {
    try {
      const result = await requestPermission();
      if (!result.granted && !result.canAskAgain) Linking.openSettings();
    } catch (error) {
      logPermissionError(error);
    }
  };

  // Ask for camera access once on arrival; if refused, offer the Settings app.
  useEffect(() => {
    if (!permission || permission.granted || !permission.canAskAgain) return;
    requestPermission().then(
      (result) => {
        if (!result.granted) {
          Alert.alert(
            "Camera access needed",
            "Cash Splitter needs your camera to scan receipts. You can turn it on in Settings.",
            [
              { text: "Not now", style: "cancel" },
              { text: "Open Settings", onPress: () => Linking.openSettings() },
            ]
          );
        }
      },
      logPermissionError
    );
  }, [permission, requestPermission]);

  const handleCameraReady = () => {
    setIsCameraReady(true);
    setCapturing(false);
  };

  const toggleCameraFacing = () => {
    setFacing((current) => (current === "back" ? "front" : "back"));
  };

  const handleSelectFromGallery = async () => {
    if (isCapturingRef.current) return;
    setCapturing(true);

    try {
      // The system photo picker needs no photo permission.
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ["images"],
        quality: 0.8,
        allowsEditing: false,
      });

      if (!result.canceled && result.assets.length > 0) {
        await openPreview(result.assets[0].uri);
      }
    } catch {
      Alert.alert("Couldn't open photos", "Please try again.");
    } finally {
      setCapturing(false);
    }
  };

  const handleCapturePhoto = async () => {
    if (isCapturingRef.current) return;

    if (!isCameraReady) {
      Alert.alert("One sec", "The camera is still starting up.");
      return;
    }

    if (!cameraRef.current) {
      Alert.alert("Camera problem", "Please close this screen and try again.");
      return;
    }

    setCapturing(true);

    try {
      const photo = await cameraRef.current.takePictureAsync({
        quality: 0.8,
        skipProcessing: false,
        base64: false,
        exif: false,
      });

      if (photo?.uri) {
        await openPreview(photo.uri);
      } else {
        Alert.alert("No photo taken", "Something went wrong. Please try again.");
      }
    } catch (error) {
      Alert.alert(
        "Couldn't take the photo",
        error instanceof Error ? error.message : "Unknown error occurred",
        [
          { text: "Try again", style: "default" },
          { text: "Pick from gallery", onPress: handleSelectFromGallery },
        ]
      );
    } finally {
      setCapturing(false);
    }
  };

  const handleCameraMountError = () => {
    setCapturing(false);
    setIsCameraReady(false);
    Alert.alert(
      "Camera won't start",
      "Another app may be using it. Try again, or pick a photo from your gallery.",
      [
        { text: "Try again", onPress: () => router.replace("/camera") },
        { text: "Pick from gallery", onPress: handleSelectFromGallery },
      ]
    );
  };

  return {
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
  };
}
