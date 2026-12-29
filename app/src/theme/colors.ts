import { useColorScheme } from "react-native";

/** The "Stickers" colours (docs/design/theme.md). The only hex values in the app. */
const light = {
  /** The screen itself. */
  background: "#B4DBFF",
  /** Cards, sheets and message bubbles. */
  surface: "#FFFFFF",
  /** Pressed rows. */
  surfacePressed: "#E6F2FF",
  line: "#D5E4F3",
  /** Input borders. */
  outline: "#62738C",
  text: "#10233F",
  textMuted: "#42536C",
  /** The dark strip at the bottom of a screen. */
  panel: "#10233F",
  onPanel: "#FFFFFF",
  onPanelMuted: "#B4DBFF",
  /** The main button when it sits on the background. */
  button: "#10233F",
  onButton: "#FFFFFF",
  /** Text links and + / − on a card. */
  accent: "#D11A66",
  danger: "#B3261E",
  overlay: "rgba(16, 35, 63, 0.6)",
};

const dark: typeof light = {
  background: "#0F2038",
  surface: "#1B3150",
  surfacePressed: "#26406A",
  line: "#2E4769",
  outline: "#8CA2BF",
  text: "#F2F7FF",
  textMuted: "#B7C8DD",
  panel: "#071222",
  onPanel: "#FFFFFF",
  onPanelMuted: "#B4DBFF",
  button: "#B4DBFF",
  onButton: "#10233F",
  accent: "#FF85B4",
  danger: "#FF9C94",
  overlay: "rgba(0, 0, 0, 0.65)",
};

/** Stickers look the same in both schemes. */
const fixed = {
  me: "#D11A66",
  onMe: "#FFFFFF",
  you: "#FFD23F",
  ink: "#10233F",
  white: "#FFFFFF",
};

const COLORS = {
  light: { ...light, ...fixed },
  dark: { ...dark, ...fixed },
};

export type Colors = typeof COLORS.light;
export type ColorName = keyof Colors;

export function useColors(): Colors {
  return COLORS[useColorScheme() === "dark" ? "dark" : "light"];
}
