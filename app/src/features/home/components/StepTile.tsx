import { View } from "react-native";
import { AppText, IconTile, type IconName, type Tone } from "@/components/ui";

export interface Step {
  icon: IconName;
  tone: Tone;
  label: string;
}

interface StepTileProps {
  step: Step;
  numeral: number;
}

/** One column of the how-it-works strip: tile, then "1 Snap". */
export function StepTile({ step, numeral }: StepTileProps) {
  return (
    <View className="flex-1 items-center gap-2">
      <IconTile icon={step.icon} tone={step.tone} />
      <AppText variant="caption" weight="bold" numberOfLines={1}>
        <AppText variant="caption" weight="bold" tone="subtle" tabular>
          {`${numeral} `}
        </AppText>
        {step.label}
      </AppText>
    </View>
  );
}
