import { useEffect, useState } from "react";
import { Animated, Easing, Image, StyleSheet, View } from "react-native";
import { AppText, Button, Panel, Screen } from "@/components/ui";
import { useReduceMotion } from "@/lib/hooks/use-reduce-motion";
import { useReceipt } from "@/lib/receipt";
import { useColors } from "@/theme";
import { useRetake } from "./use-retake";

const STRIP_HEIGHT = 36;

/** The photo, with a highlighter strip moving over it while the AI reads. */
export function ReadingScreen() {
  const { photoUri } = useReceipt();
  const colors = useColors();
  const retake = useRetake();
  const reduceMotion = useReduceMotion();
  const [height, setHeight] = useState(0);
  const [progress] = useState(() => new Animated.Value(0));

  useEffect(() => {
    if (reduceMotion || height === 0) return;
    const move = (toValue: number) =>
      Animated.timing(progress, {
        toValue,
        duration: 1800,
        easing: Easing.inOut(Easing.quad),
        useNativeDriver: true,
      });
    const loop = Animated.loop(Animated.sequence([move(1), move(0)]));
    loop.start();
    return () => loop.stop();
  }, [height, progress, reduceMotion]);

  const translateY = progress.interpolate({
    inputRange: [0, 1],
    outputRange: [0, Math.max(0, height - STRIP_HEIGHT)],
  });

  return (
    <Screen
      footer={
        <Panel>
          <Button variant="linkOnPanel" onPress={retake}>
            Retake the photo
          </Button>
        </Panel>
      }
    >
      <View accessibilityLiveRegion="polite">
        <AppText variant="title" accessibilityRole="header">
          Reading your receipt
        </AppText>
        <AppText style={styles.text}>This takes a few seconds.</AppText>
      </View>
      <View
        style={[styles.photo, { backgroundColor: colors.panel }]}
        onLayout={(event) => setHeight(event.nativeEvent.layout.height)}
      >
        {photoUri && (
          <Image
            source={{ uri: photoUri }}
            // Decodes at screen size, not at the camera's full size.
            resizeMethod="resize"
            resizeMode="contain"
            style={StyleSheet.absoluteFill}
            accessibilityLabel="Your receipt"
          />
        )}
        <Animated.View
          style={[styles.strip, { backgroundColor: colors.you, transform: [{ translateY }] }]}
        />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  text: { marginTop: 6 },
  photo: { flex: 1, marginVertical: 20, borderRadius: 22, overflow: "hidden" },
  strip: { height: STRIP_HEIGHT, opacity: 0.55 },
});
