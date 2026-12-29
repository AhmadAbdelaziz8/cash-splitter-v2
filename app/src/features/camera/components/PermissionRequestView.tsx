import { Linking, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { StatusView } from "@/components/ui";

interface PermissionRequestViewProps {
  requestPermission: () => Promise<void>;
}

export function PermissionRequestView({
  requestPermission,
}: PermissionRequestViewProps) {
  const { top, bottom } = useSafeAreaInsets();

  return (
    <View
      style={{ paddingTop: top, paddingBottom: bottom }}
      className="flex-1 bg-background px-6"
    >
      <StatusView
        tone="primary"
        icon="camera"
        title="Camera needed"
        message="To scan your receipt."
        actions={[
          { label: "Allow", icon: "camera", onPress: requestPermission },
          {
            label: "Settings",
            variant: "ghost",
            onPress: () => Linking.openSettings(),
          },
        ]}
      />
    </View>
  );
}
