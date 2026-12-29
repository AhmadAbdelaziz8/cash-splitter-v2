import { View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Button } from "@/components/ui";

interface PreviewActionsProps {
  onRetake: () => void;
  onProceed: () => void;
  isProcessing: boolean;
  hasImage: boolean;
}

export function PreviewActions({
  onRetake,
  onProceed,
  isProcessing,
  hasImage,
}: PreviewActionsProps) {
  const { bottom } = useSafeAreaInsets();

  return (
    <View
      style={{ paddingBottom: bottom + 12 }}
      className="flex-row gap-3 border-t border-border bg-surface px-5 pt-4"
    >
      <Button
        variant="secondary"
        size="lg"
        icon="camera-reverse-outline"
        disabled={isProcessing}
        className="flex-1"
        onPress={onRetake}
      >
        Retake
      </Button>
      <Button
        size="lg"
        icon="checkmark"
        elevated
        loading={isProcessing}
        loadingText="Preparing…"
        disabled={!hasImage}
        className="flex-[1.4]"
        onPress={onProceed}
      >
        Use this photo
      </Button>
    </View>
  );
}
