import { Ionicons } from "@expo/vector-icons";
import { View } from "react-native";
import { AppText, Button, Card, IconTile } from "@/components/ui";
import { useThemeColors } from "@/theme";

interface ScanSectionProps {
  onScanPress: () => void;
}

export function ScanSection({ onScanPress }: ScanSectionProps) {
  return (
    <Card hero className="mt-8">
      <ReceiptTile />
      <AppText variant="title-lg" className="mt-5">
        Got a receipt?
      </AppText>
      <AppText tone="muted" className="mt-2">
        Scan it and we’ll list every item for you. No sign-up needed.
      </AppText>
      <Button
        size="lg"
        icon="camera-outline"
        elevated
        fullWidth
        className="mt-6"
        onPress={onScanPress}
      >
        Scan a receipt
      </Button>
    </Card>
  );
}

/** The tilted receipt tile with a scan badge over its bottom-right corner. */
function ReceiptTile() {
  const colors = useThemeColors();

  return (
    <View className="self-start">
      <IconTile icon="receipt-outline" tone="accent" size="lg" tilt />
      <View className="absolute -bottom-1.5 -right-1.5 h-9 w-9 items-center justify-center rounded-full border-2 border-surface bg-primary">
        <Ionicons name="scan" size={16} color={colors["primary-foreground"]} />
      </View>
    </View>
  );
}
