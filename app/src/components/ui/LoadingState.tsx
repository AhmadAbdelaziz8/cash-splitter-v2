import { useEffect } from "react";
import { ActivityIndicator, View } from "react-native";
import Animated, {
  cancelAnimation,
  Easing,
  interpolate,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withTiming,
} from "react-native-reanimated";
import { cx } from "@/lib/utils/cx";
import { MOTION, useThemeColors } from "@/theme";
import { AppText } from "./AppText";
import { Card } from "./Card";
import { IconTile } from "./IconTile";
import { RowDivider } from "./RowDivider";

/** The scan line travels between these offsets inside the 88px tile. */
const SCAN_TOP = 14;
const SCAN_TRAVEL = 60;

const SKELETON_NAME_WIDTHS = ["w-[70%]", "w-[55%]", "w-[75%]", "w-[60%]"];

export interface LoadingStateProps {
  title: string;
  message: string;
}

/** A scanning tile over skeleton receipt rows. Static under reduced motion. */
export function LoadingState({ title, message }: LoadingStateProps) {
  const colors = useThemeColors();
  const reduceMotion = useReducedMotion();
  // One loop drives both the scan line and the skeleton pulse; 0.5 is the parked frame.
  const progress = useSharedValue(reduceMotion ? 0.5 : 0);

  useEffect(() => {
    if (reduceMotion) return;
    progress.set(
      withRepeat(
        withTiming(1, {
          duration: MOTION.loopDurationMs,
          easing: Easing.inOut(Easing.quad),
        }),
        -1,
      ),
    );
    return () => cancelAnimation(progress);
  }, [progress, reduceMotion]);

  const scanStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: SCAN_TOP + progress.get() * SCAN_TRAVEL }],
  }));
  const pulseStyle = useAnimatedStyle(() => ({
    opacity: interpolate(progress.get(), [0, 0.5, 1], [0.45, 1, 0.45]),
  }));

  return (
    <View className="w-full max-w-[560px] self-center px-5">
      <View className="items-center">
        <IconTile
          icon="receipt"
          tone="accent"
          size="lg"
          className="overflow-hidden"
        >
          <Animated.View
            style={[
              { position: "absolute", top: 0, left: 14, right: 14 },
              scanStyle,
            ]}
          >
            <View className="h-0.5 rounded-full bg-primary" />
          </Animated.View>
        </IconTile>
        <AppText variant="title" className="mt-5 text-center">
          {title}
        </AppText>
        <AppText tone="muted" className="mt-2 text-center">
          {message}
        </AppText>
        {reduceMotion && (
          <ActivityIndicator
            size="small"
            color={colors.primary}
            className="mt-4"
          />
        )}
      </View>
      <Card flush className="mt-8">
        <Animated.View style={pulseStyle}>
          {SKELETON_NAME_WIDTHS.map((nameWidth, index) => (
            <View key={nameWidth}>
              {index > 0 && <RowDivider />}
              <View className="min-h-16 flex-row items-center gap-3 px-4 py-3.5">
                <View className="h-8 w-8 rounded-xs bg-surface-muted" />
                <View className="flex-1">
                  <View
                    className={cx(
                      "h-3.5 rounded-xs bg-surface-muted",
                      nameWidth,
                    )}
                  />
                </View>
                <View className="h-3.5 w-12 rounded-xs bg-surface-muted" />
              </View>
            </View>
          ))}
        </Animated.View>
      </Card>
    </View>
  );
}
