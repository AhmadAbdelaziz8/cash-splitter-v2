import { useCameraPermissions, type CameraType, type CameraView } from "expo-camera";
import { router } from "expo-router";
import { useRef, useState } from "react";
import { Alert } from "react-native";
import { useReceipt } from "@/lib/receipt";
import { storeReceiptImage } from "@/lib/utils/file-utils";
import { pickReceiptPhoto } from "@/lib/utils/pick-photo";

export function useReceiptCamera() {
  const { readReceipt } = useReceipt();
  const ref = useRef<CameraView>(null);
  const [permission, requestPermission] = useCameraPermissions();
  const [facing, setFacing] = useState<CameraType>("back");
  const [isReady, setIsReady] = useState(false);
  const [isCapturing, setIsCapturing] = useState(false);

  const startReading = (photo: string) => {
    readReceipt(photo);
    router.push("/edit-items");
  };

  const choosePhoto = async () => {
    const photo = await pickReceiptPhoto();
    if (photo) startReading(photo);
  };

  const capture = async () => {
    if (isCapturing || !ref.current) return;
    setIsCapturing(true);
    try {
      const photo = await ref.current.takePictureAsync({ quality: 0.8 });
      startReading(await storeReceiptImage(photo.uri));
    } catch {
      Alert.alert("Couldn’t take the photo", "Try again, or choose one from your phone.");
    } finally {
      setIsCapturing(false);
    }
  };

  const onMountError = () => {
    setIsReady(false);
    Alert.alert("The camera won’t start", "Another app may be using it.", [
      { text: "Try again", onPress: () => router.replace("/camera") },
      { text: "Choose a photo", onPress: choosePhoto },
    ]);
  };

  return {
    ref,
    permission,
    requestPermission,
    facing,
    flip: () => setFacing((current) => (current === "back" ? "front" : "back")),
    isReady,
    onReady: () => setIsReady(true),
    isCapturing,
    capture,
    choosePhoto,
    onMountError,
  };
}
