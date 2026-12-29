import { View, Text } from "react-native";

export default function HomeHeader() {
  return (
    <View className="mb-5">
      <Text className="text-4xl font-bold text-slate-800">Cash Splitter</Text>
      <Text className="text-base text-slate-500 mt-1">
        Split any bill in under a minute.
      </Text>
    </View>
  );
}
