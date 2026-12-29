import type { ThemeColor } from "@/theme";
import type { TextTone } from "./AppText";

/** Soft background + matching ink, shared by IconTile and StatusChip. */
export const TONES = {
  primary: { surface: "bg-primary-soft", icon: "primary", text: "primary" },
  accent: { surface: "bg-accent-soft", icon: "accent-ink", text: "accent-ink" },
  success: { surface: "bg-success-soft", icon: "success", text: "success" },
  warning: { surface: "bg-warning-soft", icon: "warning", text: "warning" },
  danger: { surface: "bg-danger-soft", icon: "danger", text: "danger" },
  neutral: { surface: "bg-surface-muted", icon: "text-muted", text: "muted" },
  solid: {
    surface: "bg-primary",
    icon: "primary-foreground",
    text: "primary-foreground",
  },
} as const satisfies Record<
  string,
  { surface: string; icon: ThemeColor; text: TextTone }
>;

export type Tone = keyof typeof TONES;
