import { View } from "react-native";
import { AppText } from "./AppText";
import { Button, type ButtonVariant } from "./Button";
import { IconTile } from "./IconTile";
import type { Tone } from "./tones";
import type { IconName } from "./icons";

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
  actions: StatusAction[];
}

/** Centred icon, title, message and stacked actions: errors and the camera permission view. */
export function StatusView({
  tone,
  icon,
  title,
  message,
  actions,
}: StatusViewProps) {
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
        <View className="mt-8 w-full gap-3">
          {actions.map(
            ({ label, onPress, variant = "primary", icon: actionIcon }) => (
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
            ),
          )}
        </View>
      </View>
    </View>
  );
}
