import { router } from "expo-router";
import { Alert, Share, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { ShareErrorState } from "@/features/share/components/ShareErrorState";
import { SuccessState } from "@/features/share/components/SuccessState";
import { useReceipt } from "@/lib/receipt";

export function ShareLinkScreen() {
  const { shareableLink, resetState } = useReceipt();
  const { top } = useSafeAreaInsets();

  const handleShare = async () => {
    if (!shareableLink) {
      Alert.alert("No link yet", "Go back and create one first.");
      return;
    }
    try {
      await Share.share({
        message: `Here's our bill. Tap what you had to see what you owe: ${shareableLink}`,
        url: shareableLink, // iOS shows the url
        title: "Split the bill", // Android shows the title
      });
    } catch {
      Alert.alert("Couldn't share", "Please try again.");
    }
  };

  const handleDone = () => {
    resetState();
    router.replace("/");
  };

  return (
    <View style={{ paddingTop: top }} className="flex-1 px-6">
      {shareableLink ? (
        <SuccessState shareableLink={shareableLink} onShare={handleShare} onDone={handleDone} />
      ) : (
        <ShareErrorState onDone={handleDone} />
      )}
    </View>
  );
}
