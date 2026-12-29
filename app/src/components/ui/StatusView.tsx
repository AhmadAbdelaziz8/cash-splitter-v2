import { Ionicons } from "@expo/vector-icons";
import { View } from "react-native";
import { useThemeColors } from "@/theme";
import { AppText } from "./AppText";
import { Button, type ButtonVariant } from "./Button";
import { IconTile } from "./IconTile";
import type { Tone } from "./tones";
import type { IconName } from "./types";

export interface StatusAction {
  label: string;
  onPress: () => void;
  /** Stack order is primary, secondary, ghost. */
  variant?: Exclude<ButtonVariant, "destructive">;
  icon?: IconName;
}

export interface StatusViewProps {
  tone: Tone;
  icon: IconName;
  title: string;
  message: string;
  tip?: string;
  actions: StatusAction[];
}

/** Centred icon, title, message and stacked actions: error screens and the camera permission view. */
export function StatusView({ tone, icon, title, message, tip, actions }: StatusViewProps) {
  const colors = useThemeColors();

  return (
    <View className="flex-1 justify-center">
      <View className="w-full max-w-[340px] items-center self-center">
        <IconTile icon={icon} tone={tone} size="lg" />
        <AppText variant="title-lg" className="mt-6 text-center">
          {title}
        </AppText>
        <AppText tone="muted" className="mt-2 text-center">
          {message}
        </AppText>
        {tip && (
          <View className="mt-6 w-full flex-row gap-3 rounded-md bg-surface-muted p-4">
            <Ionicons name="bulb-outline" size={18} color={colors["text-subtle"]} />
            <AppText variant="caption" tone="muted" className="flex-1">
              {tip}
            </AppText>
          </View>
        )}
        <View className="mt-8 w-full gap-3">
          {actions.map(({ label, onPress, variant = "primary", icon: actionIcon }) => (
            <Button
              key={label}
              variant={variant}
              size={variant === "ghost" ? "md" : "lg"}
              icon={actionIcon}
              fullWidth
              onPress={onPress}
            >
              {label}
            </Button>
          ))}
        </View>
      </View>
    </View>
  );
}
