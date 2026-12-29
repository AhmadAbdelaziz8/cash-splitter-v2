import { Ionicons } from "@expo/vector-icons";
import { useEffect } from "react";
import { View } from "react-native";
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";
import { MOTION, useThemeColors } from "@/theme";
import { AppText } from "./AppText";

/** Receipt motif 3: the tilted "READY" stamp on the share screen. Springs in on mount. */
export function Stamp() {
  const colors = useThemeColors();
  const reduceMotion = useReducedMotion();
  const scale = useSharedValue(reduceMotion ? 1 : MOTION.stampFromScale);

  useEffect(() => {
    if (!reduceMotion) scale.set(withSpring(1));
  }, [scale, reduceMotion]);

  const scaleStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.get() }],
  }));

  return (
    <Animated.View style={scaleStyle}>
      <View className="h-[104px] w-[104px] -rotate-6 items-center justify-center rounded-full border-2 border-primary bg-primary-soft">
        <View className="absolute inset-1.5 rounded-full border border-dashed border-primary" />
        <Ionicons name="checkmark" size={36} color={colors.primary} />
        <AppText variant="overline" tone="primary">
          Ready
        </AppText>
      </View>
    </Animated.View>
  );
}
