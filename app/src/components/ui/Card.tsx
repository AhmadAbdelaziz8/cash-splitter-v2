import { View, type ViewProps } from "react-native";
import { cx } from "@/lib/utils/cx";
import { useShadow } from "@/theme";

export interface CardProps extends ViewProps {
  /** Bigger radius and padding, for the one hero card on a screen. */
  hero?: boolean;
  /** No padding and clipped corners, for lists of rows. */
  flush?: boolean;
  className?: string;
}

export function Card({ hero = false, flush = false, className, style, ...props }: CardProps) {
  const shadow = useShadow("card");

  return (
    <View
      style={[shadow, style]}
      className={cx(
        "border border-border bg-surface",
        hero ? "rounded-xl" : "rounded-lg",
        flush ? "overflow-hidden" : hero ? "p-6" : "p-5",
        className
      )}
      {...props}
    />
  );
}
