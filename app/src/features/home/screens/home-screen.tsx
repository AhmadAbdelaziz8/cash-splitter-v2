import { router } from "expo-router";
import { View, ScrollView } from "react-native";
import HomeHeader from "@/features/home/components/HomeHeader";
import ScanSection from "@/features/home/components/ScanSection";
import FeaturesSection from "@/features/home/components/FeaturesSection";
import { useReceipt } from "@/lib/receipt";

const FEATURES = [
  {
    icon: "camera-outline" as const,
    title: "Snap the receipt",
    description: "Take a photo or pick one from your gallery.",
  },
  {
    icon: "sparkles-outline" as const,
    title: "Items appear for you",
    description: "AI reads every item, price, tax and service charge.",
  },
  {
    icon: "create-outline" as const,
    title: "Fix anything",
    description: "Edit, add or remove items before you share.",
  },
  {
    icon: "share-social-outline" as const,
    title: "Share one link",
    description: "Friends tap what they had and see what they owe.",
  },
];

export function HomeScreen() {
  const { resetState } = useReceipt();

  const startScan = () => {
    resetState();
    router.push("/camera");
  };

  return (
    <ScrollView className="flex-1 bg-white">
      <View className="w-full max-w-4xl mx-auto px-6 sm:px-8 lg:px-10 py-10">
        <HomeHeader />
        <ScanSection onScanPress={startScan} />
        <FeaturesSection features={FEATURES} />
      </View>
    </ScrollView>
  );
}
