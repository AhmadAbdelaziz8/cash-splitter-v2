import React from "react";
import { View, Share, Alert } from "react-native";
import { useReceipt } from "@/lib/receipt";
import { router } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import SuccessState from "@/features/share/components/SuccessState";
import ShareErrorState from "@/features/share/components/ShareErrorState";

export function ShareLinkScreen() {
  const { shareableLink, resetState } = useReceipt();
  const insets = useSafeAreaInsets();

  const handleShare = async () => {
    if (!shareableLink) {
      Alert.alert("No link yet", "Go back and create one first.");
      return;
    }
    try {
      await Share.share({
        message: `Here's our bill. Tap what you had to see what you owe: ${shareableLink}`,
        url: shareableLink, // For iOS, url is more prominent
        title: "Split the bill", // For Android, title is shown
      });
    } catch (error) {
      Alert.alert("Couldn't share", "Please try again.");
    }
  };

  const handleDone = () => {
    resetState();
    router.replace("/(tabs)");
  };

  return (
    <View className="flex-1 px-5">
      {!shareableLink ? (
        <ShareErrorState onDone={handleDone} />
      ) : (
        <SuccessState
          shareableLink={shareableLink}
          onShare={handleShare}
          onDone={handleDone}
        />
      )}
    </View>
  );
}

