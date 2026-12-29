import { View } from "react-native";

const DOTS = Array.from({ length: 100 }, (_, index) => index);

/**
 * Receipt motif 1: background-coloured dots that bite a scalloped edge out of
 * the top of the totals sheet. The sheet must sit directly on bg-background.
 */
export function Perforation() {
  return (
    <View className="pointer-events-none absolute -top-[3px] left-0 right-0 h-1.5 flex-row gap-1 overflow-hidden">
      {DOTS.map((dot) => (
        <View key={dot} className="h-1.5 w-1.5 rounded-full bg-background" />
      ))}
    </View>
  );
}
