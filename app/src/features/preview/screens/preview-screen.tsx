import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { Alert, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { StatusView } from "@/components/ui";
import { ImagePreview } from "@/features/preview/components/ImagePreview";
import { PreviewActions } from "@/features/preview/components/PreviewActions";
import { useReceipt } from "@/lib/receipt";
import { deleteImageFile, isReceiptUri } from "@/lib/utils/file-utils";
import { parseImage } from "@/lib/utils/image-utils";

export function PreviewScreen() {
  const params = useLocalSearchParams<{ imageUri?: string }>();
  // Only photos this app stored: the route can also be opened by a deep link.
  const imageUri = params.imageUri && isReceiptUri(params.imageUri) ? params.imageUri : undefined;
  const [isProcessing, setIsProcessing] = useState(false);
  const [imageLoaded, setImageLoaded] = useState(false);
  const { setImageBase64 } = useReceipt();
  const { top, bottom } = useSafeAreaInsets();

  const handleRetake = async () => {
    if (isProcessing) return;

    if (imageUri) {
      await deleteImageFile(imageUri);
    }

    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace("/camera");
    }
  };

  const handleProceed = async () => {
    if (!imageUri) {
      Alert.alert("No photo", "Please take the photo again.");
      return;
    }
    if (isProcessing) return;

    setIsProcessing(true);
    try {
      setImageBase64(await parseImage(imageUri));
      await deleteImageFile(imageUri);
      // Replace: the photo is gone, so back from the items goes to the camera.
      router.replace("/edit-items");
    } catch (error) {
      Alert.alert(
        "Couldn't use this photo",
        error instanceof Error ? error.message : "Please try another photo."
      );
      setIsProcessing(false);
    }
  };

  if (!imageUri) {
    return (
      <View
        style={{ paddingTop: top, paddingBottom: bottom }}
        className="flex-1 bg-background px-6"
      >
        <StatusView
          tone="danger"
          icon="alert-circle-outline"
          title="No photo yet"
          message="We didn’t get the photo. Please try again."
          actions={[{ label: "Take photo", icon: "camera-outline", onPress: handleRetake }]}
        />
      </View>
    );
  }

  return (
    <View style={{ paddingTop: top }} className="flex-1 bg-background">
      <ImagePreview
        imageUri={imageUri}
        onImageLoad={() => setImageLoaded(true)}
        onImageError={() => setImageLoaded(false)}
      />
      <PreviewActions
        onRetake={handleRetake}
        onProceed={handleProceed}
        isProcessing={isProcessing}
        hasImage={imageLoaded}
      />
    </View>
  );
}
