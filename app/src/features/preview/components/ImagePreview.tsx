import { useState } from "react";
import { ActivityIndicator, Image, View } from "react-native";
import { AppText, IconTile } from "@/components/ui";
import { useThemeColors } from "@/theme";

type LoadState = "loading" | "loaded" | "failed";

interface ImagePreviewProps {
  imageUri: string;
  onImageLoad?: () => void;
  onImageError?: () => void;
}

/** The receipt photo in a bordered frame, with loading and failed states. */
export function ImagePreview({ imageUri, onImageLoad, onImageError }: ImagePreviewProps) {
  const colors = useThemeColors();
  const [loadState, setLoadState] = useState<LoadState>("loading");

  const handleLoad = () => {
    setLoadState("loaded");
    onImageLoad?.();
  };

  const handleError = () => {
    setLoadState("failed");
    onImageError?.();
  };

  return (
    <View className="m-5 flex-1 overflow-hidden rounded-lg border border-border bg-surface-muted">
      <Image
        source={{ uri: imageUri }}
        className="h-full w-full"
        resizeMode="contain"
        accessible
        accessibilityLabel="Your receipt photo"
        onLoad={handleLoad}
        onError={handleError}
        style={{ opacity: loadState === "loaded" ? 1 : 0 }}
      />

      {loadState === "loading" && (
        <View className="absolute inset-0 items-center justify-center gap-3">
          <ActivityIndicator size="large" color={colors.primary} />
          <AppText variant="caption" tone="muted">
            Loading image...
          </AppText>
        </View>
      )}

      {loadState === "failed" && (
        <View className="absolute inset-0 items-center justify-center px-6">
          <IconTile icon="image-outline" tone="neutral" />
          <AppText variant="caption" tone="muted" className="mt-3 text-center">
            Couldn’t show this photo
          </AppText>
          <AppText variant="caption" tone="subtle" className="mt-1 text-center">
            Try taking another one
          </AppText>
        </View>
      )}
    </View>
  );
}
