import { dark, fixed, light } from "./palette";
import { useColorScheme } from "./use-color-scheme";

const COLORS = {
  light: { ...light, ...fixed },
  dark: { ...dark, ...fixed },
};

export type ThemeColors = typeof COLORS.light;
export type ThemeColor = keyof ThemeColors;

/**
 * Hex values for the active scheme, for props that cannot take a className:
 * Ionicons `color`, ActivityIndicator `color`, `placeholderTextColor`.
 */
export function useThemeColors(): ThemeColors {
  return COLORS[useColorScheme()];
}
