import { View } from "react-native";
import { AppText, IconTile, type IconName, type Tone } from "@/components/ui";

export interface Step {
  icon: IconName;
  tone: Tone;
  title: string;
  description: string;
}

interface StepRowProps {
  step: Step;
  /** "01" to "04". */
  numeral: string;
}

export function StepRow({ step, numeral }: StepRowProps) {
  return (
    <View className="flex-row gap-4 p-4">
      <IconTile icon={step.icon} tone={step.tone} />
      <View className="flex-1">
        <AppText variant="headline">{step.title}</AppText>
        <AppText variant="callout" tone="muted" className="mt-0.5">
          {step.description}
        </AppText>
      </View>
      <AppText variant="numeral" tone="subtle" tabular>
        {numeral}
      </AppText>
    </View>
  );
}
