import { DarkTheme, DefaultTheme, type Theme } from "expo-router";
import { dark, light } from "./palette";

const withPalette = (base: Theme, colors: typeof light): Theme => ({
  ...base,
  colors: {
    ...base.colors,
    primary: colors.primary,
    background: colors.background,
    card: colors.background,
    text: colors.text,
    border: colors.border,
  },
});

export const navigationThemes = {
  light: withPalette(DefaultTheme, light),
  dark: withPalette(DarkTheme, dark),
};
