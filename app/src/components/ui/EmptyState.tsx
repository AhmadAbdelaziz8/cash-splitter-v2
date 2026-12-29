import { View } from "react-native";
import { AppText } from "./AppText";
import { Button } from "./Button";
import { IconTile } from "./IconTile";
import type { IconName } from "./types";

export interface EmptyStateProps {
  title: string;
  message: string;
  actionLabel: string;
  onAction: () => void;
  icon?: IconName;
}

/** Sits inside the receipt card when it has no rows. */
export function EmptyState({
  title,
  message,
  actionLabel,
  onAction,
  icon = "receipt-outline",
}: EmptyStateProps) {
  return (
    <View className="items-center px-5 py-10">
      <IconTile icon={icon} tone="accent" size="lg" tilt />
      <AppText variant="title" className="mt-5 text-center">
        {title}
      </AppText>
      <AppText tone="muted" className="mt-2 max-w-[280px] text-center">
        {message}
      </AppText>
      <Button icon="add" className="mt-6" onPress={onAction}>
        {actionLabel}
      </Button>
    </View>
  );
}
