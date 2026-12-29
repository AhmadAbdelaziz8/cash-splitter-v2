import { useEffect, useState } from "react";
import { AccessibilityInfo } from "react-native";

/** True when the phone is set to reduce motion. Starts true, so nothing moves before we know. */
export function useReduceMotion(): boolean {
  const [reduceMotion, setReduceMotion] = useState(true);

  useEffect(() => {
    AccessibilityInfo.isReduceMotionEnabled().then(setReduceMotion);
    const subscription = AccessibilityInfo.addEventListener(
      "reduceMotionChanged",
      setReduceMotion
    );
    return () => subscription.remove();
  }, []);

  return reduceMotion;
}
