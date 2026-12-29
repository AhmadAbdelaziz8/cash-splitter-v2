import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { StatusBar } from "expo-status-bar";
import { useEffect } from "react";
import { useColorScheme } from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { ReceiptProvider } from "@/lib/receipt";
import { clearReceiptImages } from "@/lib/utils/file-utils";
import { useColors, useThemeFonts } from "@/theme";

export { ErrorBoundary } from "expo-router";

SplashScreen.preventAutoHideAsync();
// Receipt photos from a previous run are never needed again.
clearReceiptImages();

export default function RootLayout() {
  const fontsReady = useThemeFonts();
  const colors = useColors();
  const base = useColorScheme() === "dark" ? DarkTheme : DefaultTheme;

  useEffect(() => {
    if (fontsReady) SplashScreen.hideAsync();
  }, [fontsReady]);

  if (!fontsReady) return null;

  return (
    <ReceiptProvider>
      <SafeAreaProvider>
        <ThemeProvider
          value={{ ...base, colors: { ...base.colors, background: colors.background } }}
        >
          {/* Screens draw edge to edge and pad for the safe area themselves. */}
          <Stack
            screenOptions={{
              headerShown: false,
              contentStyle: { backgroundColor: colors.background },
            }}
          />
          <StatusBar style="auto" />
        </ThemeProvider>
      </SafeAreaProvider>
    </ReceiptProvider>
  );
}
