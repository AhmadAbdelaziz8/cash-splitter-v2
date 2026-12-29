import { Gabarito_500Medium } from "@expo-google-fonts/gabarito/500Medium";
import { Gabarito_700Bold } from "@expo-google-fonts/gabarito/700Bold";
import { Gabarito_900Black } from "@expo-google-fonts/gabarito/900Black";
import { useFonts } from "expo-font";

/** Android ignores fontWeight on custom fonts, so each weight is its own family. */
export const FONTS = {
  medium: "Gabarito_500Medium",
  bold: "Gabarito_700Bold",
  black: "Gabarito_900Black",
} as const;

/** True once the fonts are loaded, or failed to load (the app then uses system fonts). */
export function useThemeFonts(): boolean {
  const [loaded, error] = useFonts({
    Gabarito_500Medium,
    Gabarito_700Bold,
    Gabarito_900Black,
  });
  return loaded || error !== null;
}
