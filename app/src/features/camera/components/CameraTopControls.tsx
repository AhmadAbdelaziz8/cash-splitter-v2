import { View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { IconButton } from "@/components/ui";

interface CameraTopControlsProps {
  onBack: () => void;
  onToggleFacing: () => void;
}

export function CameraTopControls({
  onBack,
  onToggleFacing,
}: CameraTopControlsProps) {
  const { top } = useSafeAreaInsets();

  return (
    <View
      style={{ paddingTop: top + 12 }}
      className="absolute left-0 right-0 top-0 flex-row justify-between px-5"
    >
      <IconButton
        variant="glass"
        icon="back"
        accessibilityLabel="Go back"
        onPress={onBack}
      />
      <IconButton
        variant="glass"
        icon="flip"
        accessibilityLabel="Flip camera"
        onPress={onToggleFacing}
      />
    </View>
  );
}
