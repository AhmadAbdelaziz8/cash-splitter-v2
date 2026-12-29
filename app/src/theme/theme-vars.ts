import { vars } from "nativewind";
import { toCssVariables } from "./css-variables";
import { dark, light } from "./palette";

/** NativeWind style objects that set every `--color-<token>` for a scheme. */
export const themeVars = {
  light: vars(toCssVariables(light)),
  dark: vars(toCssVariables(dark)),
};
