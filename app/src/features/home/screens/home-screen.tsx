import { router } from "expo-router";
import { ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { HomeHeader } from "@/features/home/components/HomeHeader";
import { HowItWorks } from "@/features/home/components/HowItWorks";
import { ScanSection } from "@/features/home/components/ScanSection";
import { useReceipt } from "@/lib/receipt";

export function HomeScreen() {
  const { resetState } = useReceipt();
  const insets = useSafeAreaInsets();

  const startScan = () => {
    resetState();
    router.push("/camera");
  };

  return (
    <ScrollView
      className="flex-1 bg-background"
      contentContainerStyle={{ paddingTop: insets.top + 24, paddingBottom: insets.bottom + 40 }}
    >
      <View className="w-full max-w-[560px] self-center px-5">
        <HomeHeader />
        <ScanSection onScanPress={startScan} />
        <HowItWorks />
      </View>
    </ScrollView>
  );
}
