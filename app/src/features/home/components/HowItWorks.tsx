import { Fragment } from "react";
import { View } from "react-native";
import { AppText, Card, RowDivider } from "@/components/ui";
import { StepRow, type Step } from "@/features/home/components/StepRow";

/** Tile tones run primary, accent, success, then solid for the payoff. */
const STEPS = [
  {
    icon: "camera-outline",
    tone: "primary",
    title: "Snap the receipt",
    description: "Take a photo or pick one from your gallery.",
  },
  {
    icon: "sparkles-outline",
    tone: "accent",
    title: "Items appear for you",
    description: "AI reads every item, price, tax and service charge.",
  },
  {
    icon: "create-outline",
    tone: "success",
    title: "Fix anything",
    description: "Edit, add or remove items before you share.",
  },
  {
    icon: "share-social-outline",
    tone: "solid",
    title: "Share one link",
    description: "Friends tap what they had and see what they owe.",
  },
] as const satisfies readonly Step[];

export function HowItWorks() {
  return (
    <View className="mt-8">
      <AppText variant="overline" tone="muted" accessibilityRole="header">
        How it works
      </AppText>
      <AppText variant="callout" tone="muted" className="mt-1">
        Four quick steps, and nobody does math at the table.
      </AppText>
      <Card flush className="mt-4">
        {STEPS.map((step, index) => (
          <Fragment key={step.title}>
            {index > 0 && <RowDivider />}
            <StepRow step={step} numeral={String(index + 1).padStart(2, "0")} />
          </Fragment>
        ))}
      </Card>
    </View>
  );
}
