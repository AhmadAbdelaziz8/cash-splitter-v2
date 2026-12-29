import "../global.css";
import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { useEffect } from "react";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { ReceiptProvider } from "@/lib/receipt";
import { ThemeRoot, useThemeColors, useThemeFonts } from "@/theme";

export { ErrorBoundary } from "expo-router";

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const fontsReady = useThemeFonts();

  useEffect(() => {
    if (fontsReady) SplashScreen.hideAsync();
  }, [fontsReady]);

  if (!fontsReady) return null;

  return (
    <ReceiptProvider>
      <SafeAreaProvider>
        <ThemeRoot>
          <AppStack />
        </ThemeRoot>
      </SafeAreaProvider>
    </ReceiptProvider>
  );
}

/** Screens draw edge to edge and pad for the safe area themselves. */
function AppStack() {
  const colors = useThemeColors();

  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: colors.background },
      }}
    />
  );
}
