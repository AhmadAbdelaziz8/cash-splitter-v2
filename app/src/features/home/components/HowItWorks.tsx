import { View } from "react-native";
import { AppText, Card } from "@/components/ui";
import { StepTile, type Step } from "@/features/home/components/StepTile";

/** Tile tones run primary, accent, success, then solid for the payoff. */
const STEPS = [
  { icon: "camera", tone: "primary", label: "Snap" },
  { icon: "sparkle", tone: "accent", label: "AI reads" },
  { icon: "pencil", tone: "success", label: "Tweak" },
  { icon: "share", tone: "solid", label: "Share" },
] as const satisfies readonly Step[];

export function HowItWorks() {
  return (
    <View className="mt-8">
      <AppText variant="overline" tone="muted" accessibilityRole="header">
        How it works
      </AppText>
      <Card className="mt-3 flex-row justify-between">
        {STEPS.map((step, index) => (
          <StepTile key={step.label} step={step} numeral={index + 1} />
        ))}
      </Card>
    </View>
  );
}
