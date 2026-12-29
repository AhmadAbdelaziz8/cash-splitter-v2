import { View } from "react-native";
import { cx } from "@/lib/utils/cx";

const SEGMENTS = Array.from({ length: 80 }, (_, index) => index);

/**
 * Receipt motif 2: a dashed line, only directly above a Total. Built from Views
 * because React Native cannot dash a single border side.
 */
export function DashedDivider({ className }: { className?: string }) {
  return (
    <View className={cx("flex-row gap-1 overflow-hidden", className)}>
      {SEGMENTS.map((segment) => (
        <View key={segment} className="h-[1.5px] w-1.5 bg-border-strong" />
      ))}
    </View>
  );
}
