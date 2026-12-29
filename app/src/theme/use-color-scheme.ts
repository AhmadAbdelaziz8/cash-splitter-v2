import { useColorScheme as useSystemColorScheme } from "react-native";

export type ColorScheme = "light" | "dark";

/** The system scheme, narrowed to the two themes the app ships. */
export function useColorScheme(): ColorScheme {
  return useSystemColorScheme() === "dark" ? "dark" : "light";
}
