import { useState, useRef, useEffect, useCallback } from "react";
import { Alert, Linking, Platform } from "react-native";
import * as FileSystem from "expo-file-system/legacy";
import {
  CameraView,
  useCameraPermissions,
  CameraType,
  CameraMountError,
} from "expo-camera";
import * as ImagePicker from "expo-image-picker";
import { router } from "expo-router";
import { useReceipt } from "@/lib/receipt";

interface UseCameraLogicResult {
  cameraRef: React.RefObject<CameraView | null>;
  facing: CameraType;
  permission: ReturnType<typeof useCameraPermissions>[0];
  permissionStatus: string;
  isCameraReady: boolean;
  isCapturing: boolean;
  requestCameraPermission: () => Promise<void>;
  handleCameraReady: () => void;
  toggleCameraFacing: () => void;
  handleCapturePhoto: () => Promise<void>;
  handleSelectFromGallery: () => Promise<void>;
  handleCameraMountError: (error: CameraMountError) => void;
}

export function useCameraLogic(): UseCameraLogicResult {
  const cameraRef = useRef<CameraView>(null);
  const [facing, setFacing] = useState<CameraType>("back");
  const [permission, requestPermission] = useCameraPermissions();
  const [permissionError, setPermissionError] = useState(false);
  const permissionStatus = permissionError
    ? "error"
    : permission
      ? permission.granted
        ? "granted"
        : "denied"
      : "unknown";
  const [isCameraReady, setIsCameraReady] = useState(false);
  const [isCapturing, setIsCapturing] = useState(false);
  const isCapturingRef = useRef(false);

  const storeImageTemporarily =
    Platform.OS === "web"
      ? (uri: string) => Promise.resolve(uri)
      : async (originalUri: string): Promise<string> => {
          try {
            const imageDir = FileSystem.documentDirectory + "images/";
            await FileSystem.makeDirectoryAsync(imageDir, {
              intermediates: true,
            });
            const fileName = Date.now() + "_receipt.jpg";
            const newPersistentUri = imageDir + fileName;
            await FileSystem.copyAsync({
              from: originalUri,
              to: newPersistentUri,
            });
            if (__DEV__) {
              console.log(
                "CAMERA_DEBUG: Image copied to persistent URI:",
                newPersistentUri
              );
            }
            return newPersistentUri;
          } catch (e) {
            if (__DEV__) {
              console.error(
                "CAMERA_DEBUG: Failed to copy image to persistent dir:",
                e
              );
            }
            throw e;
          }
        };

  const requestCameraPermission = async () => {
    try {
      const result = await requestPermission();
      setPermissionError(false);
      if (!result.granted && !result.canAskAgain) Linking.openSettings();
    } catch (error) {
      console.error("Error requesting camera permission:", error);
      setPermissionError(true);
    }
  };

  // Ask for camera access once on arrival; if refused, offer the Settings app.
  useEffect(() => {
    if (!permission || permission.granted || !permission.canAskAgain) return;
    requestPermission().then(
      (result) => {
        setPermissionError(false);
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
      (error) => {
        console.error("Error requesting camera permission:", error);
        setPermissionError(true);
      }
    );
  }, [permission, requestPermission]);


  const handleCameraReady = useCallback(() => {
    console.log("CAMERA_DEBUG: Camera is ready");
    setIsCameraReady(true);
    isCapturingRef.current = false;
    setIsCapturing(false);
  }, []);

  const toggleCameraFacing = useCallback(() => {
    setFacing((current) => (current === "back" ? "front" : "back"));
  }, []);

  const handleSelectFromGallery = useCallback(async () => {
    if (isCapturingRef.current) {
      if (__DEV__)
        console.log("CAMERA_DEBUG: Gallery selection already in progress.");
      return;
    }

    isCapturingRef.current = true;
    setIsCapturing(true);

    try {
      const { status } =
        await ImagePicker.requestMediaLibraryPermissionsAsync();

      if (status !== "granted") {
        Alert.alert(
          "Photo access needed",
          "Allow photo access to pick a receipt from your gallery.",
          [
            { text: "Cancel", style: "cancel" },
            { text: "Open Settings", onPress: () => Linking.openSettings() },
          ]
        );
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ["images"],
        quality: 0.8,
        allowsEditing: false,
      });

      if (!result.canceled && result.assets && result.assets.length > 0) {
        const persistentUri = await storeImageTemporarily(result.assets[0].uri);
        console.log(
          "CAMERA_DEBUG: Navigating to preview from gallery with URI:",
          persistentUri
        );
        router.push({
          pathname: "/preview",
          params: { imageUri: persistentUri },
        });
      }
    } catch (error) {
      console.error("CAMERA_DEBUG: Error picking image:", error);
      Alert.alert("Couldn't open photos", "Please try again.");
    } finally {
      isCapturingRef.current = false;
      setIsCapturing(false);
    }
  }, [storeImageTemporarily]);

  const handleCapturePhoto = useCallback(async () => {
    if (isCapturingRef.current) {
      if (__DEV__) console.log("CAMERA_DEBUG: Capture already in progress.");
      return;
    }

    if (!isCameraReady) {
      Alert.alert(
        "One sec",
        "The camera is still starting up."
      );
      return;
    }

    if (!cameraRef.current) {
      Alert.alert("Camera problem", "Please close this screen and try again.");
      return;
    }

    isCapturingRef.current = true;
    setIsCapturing(true);
    console.log("CAMERA_DEBUG: Starting photo capture");

    try {
      const photo = await cameraRef.current.takePictureAsync({
        quality: 0.8,
        skipProcessing: false,
        base64: false,
        exif: false,
      });

      console.log(
        "CAMERA_DEBUG: Photo captured:",
        photo?.uri ? "Success" : "Failed"
      );

      if (photo?.uri) {
        const persistentUri = await storeImageTemporarily(photo.uri);
        console.log(
          "CAMERA_DEBUG: Navigating to preview with URI:",
          persistentUri
        );
        router.push({
          pathname: "/preview",
          params: { imageUri: persistentUri },
        });
      } else {
        Alert.alert(
          "No photo taken",
          "Something went wrong. Please try again."
        );
      }
    } catch (error) {
      console.error("CAMERA_DEBUG: Failed to take picture:", error);
      let errorMessage = "Unknown error occurred";
      if (error instanceof Error) {
        errorMessage = error.message;
      }
      Alert.alert("Couldn't take the photo", errorMessage, [
        { text: "Try again", style: "default" },
        { text: "Pick from gallery", onPress: handleSelectFromGallery },
      ]);
    } finally {
      console.log("CAMERA_DEBUG: Finalizing capture, resetting state.");
      isCapturingRef.current = false;
      setIsCapturing(false);
    }
  }, [isCameraReady, handleSelectFromGallery, storeImageTemporarily]);

  const handleCameraMountError = useCallback(
    (error: CameraMountError) => {
      console.error("CAMERA_DEBUG: Camera mount error:", error);
      isCapturingRef.current = false;
      setIsCapturing(false);
      setIsCameraReady(false);
      Alert.alert(
        "Camera won't start",
        "Another app may be using it. Try again, or pick a photo from your gallery.",
        [
          {
            text: "Try again",
            onPress: () => {
              router.replace("/camera");
            },
          },
          { text: "Pick from gallery", onPress: handleSelectFromGallery },
        ]
      );
    },
    [handleSelectFromGallery]
  );

  return {
    cameraRef,
    facing,
    permission,
    permissionStatus,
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
