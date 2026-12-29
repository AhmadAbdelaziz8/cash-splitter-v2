import { useColorScheme } from "./use-color-scheme";

/** Light-mode shadows (docs/design/theme.md, section 5.3). */
const SHADOWS = {
  /** Hero card and receipt card. */
  card: "0 4px 12px rgba(90,58,34,0.08)",
  /** The one elevated CTA per screen. */
  pop: "0 8px 16px rgba(190,59,35,0.28)",
  /** Totals sheet and modal sheets. */
  sheet: "0 -6px 20px rgba(90,58,34,0.10)",
} as const;

export type ShadowName = keyof typeof SHADOWS;

/**
 * A `{ boxShadow }` style in light mode, `undefined` in dark mode, where depth
 * comes from the surface steps and borders instead.
 */
export function useShadow(name: ShadowName) {
  return useColorScheme() === "light" ? { boxShadow: SHADOWS[name] } : undefined;
}
