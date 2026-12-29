import { Linking, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { StatusView } from "@/components/ui";

interface PermissionRequestViewProps {
  requestPermission: () => Promise<void>;
}

export function PermissionRequestView({ requestPermission }: PermissionRequestViewProps) {
  const { top, bottom } = useSafeAreaInsets();

  return (
    <View style={{ paddingTop: top, paddingBottom: bottom }} className="flex-1 bg-background px-6">
      <StatusView
        tone="primary"
        icon="camera-outline"
        title="Camera access needed"
        message="Cash Splitter needs your camera to scan receipts."
        actions={[
          { label: "Allow camera", icon: "camera-outline", onPress: requestPermission },
          { label: "Open Settings", variant: "ghost", onPress: () => Linking.openSettings() },
        ]}
      />
    </View>
  );
}
