import { ThemeProvider } from "expo-router";
import { StatusBar } from "expo-status-bar";
import type { PropsWithChildren } from "react";
import { View } from "react-native";
import { navigationThemes } from "./navigation-theme";
import { themeVars } from "./theme-vars";
import { useColorScheme } from "./use-color-scheme";

/** Sets the colour variables and navigation theme for the system scheme. */
export function ThemeRoot({ children }: PropsWithChildren) {
  const scheme = useColorScheme();

  return (
    <ThemeProvider value={navigationThemes[scheme]}>
      <View style={themeVars[scheme]} className="flex-1 bg-background">
        {children}
      </View>
      <StatusBar style="auto" />
    </ThemeProvider>
  );
}
