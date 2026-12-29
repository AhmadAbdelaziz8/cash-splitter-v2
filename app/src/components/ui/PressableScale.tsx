import { Pressable, type GestureResponderEvent, type PressableProps } from "react-native";
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { MOTION } from "@/theme";

export interface PressableScaleProps extends PressableProps {
  /** Layout classes for the touch target (margins, flex, width). */
  className?: string;
  scaleTo?: number;
}

/**
 * Pressable that shrinks slightly while held; static under reduced motion.
 * Put the visual classes on a View inside it: Reanimated views here take no className.
 */
export function PressableScale({
  scaleTo = MOTION.pressScale,
  onPressIn,
  onPressOut,
  children,
  ...props
}: PressableScaleProps) {
  const reduceMotion = useReducedMotion();
  const scale = useSharedValue(1);
  const scaleStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.get() }],
  }));

  const animateTo = (value: number) => {
    if (!reduceMotion) {
      scale.set(withTiming(value, { duration: MOTION.pressDurationMs }));
    }
  };

  const handlePressIn = (event: GestureResponderEvent) => {
    animateTo(scaleTo);
    onPressIn?.(event);
  };

  const handlePressOut = (event: GestureResponderEvent) => {
    animateTo(1);
    onPressOut?.(event);
  };

  return (
    <Pressable onPressIn={handlePressIn} onPressOut={handlePressOut} {...props}>
      {(state) => (
        <Animated.View style={scaleStyle}>
          {typeof children === "function" ? children(state) : children}
        </Animated.View>
      )}
    </Pressable>
  );
}
