import React from "react";
import { View, Text, TouchableOpacity } from "react-native";
import { Ionicons } from "@expo/vector-icons";

interface ShareErrorStateProps {
  onDone: () => void;
}

export default function ShareErrorState({ onDone }: ShareErrorStateProps) {
  return (
    <View className="flex-1 justify-center items-center px-5">
      <Ionicons
        name="alert-circle-outline"
        size={60}
        color="#ef4444"
        className="mb-5"
      />

      <Text className="text-3xl font-bold text-slate-800 text-center mb-4">
        No link yet
      </Text>

      <Text className="text-base text-slate-600 text-center mb-8 leading-6">
        We couldn’t create the link. Go back and try again.
      </Text>

      <TouchableOpacity
        className="bg-slate-200 flex-row items-center justify-center py-4 px-6 rounded-xl w-full shadow-lg"
        onPress={onDone}
      >
        <Ionicons
          name="home-outline"
          size={20}
          color="#475569"
          className="mr-3"
        />
        <Text className="text-slate-800 text-lg font-semibold">
          Back to home
        </Text>
      </TouchableOpacity>
    </View>
  );
}
