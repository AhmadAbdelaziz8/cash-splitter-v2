/**
 * Colour tokens for the "Supper Club" theme (docs/design/theme.md, section 2).
 * This is the only file in the app with hex values. Tailwind, the NativeWind
 * CSS variables and useThemeColors() all read from it.
 */

const light = {
  background: "#FBF5EC",
  surface: "#FFFDF9",
  "surface-raised": "#FFFFFF",
  "surface-muted": "#F5EBDD",
  border: "#E8DCCB",
  "border-strong": "#8C7560",
  text: "#2B1D16",
  "text-muted": "#6A574A",
  "text-subtle": "#7A6657",
  primary: "#BE3B23",
  "primary-pressed": "#A3311C",
  "primary-foreground": "#FFFFFF",
  "primary-soft": "#FDEAE2",
  accent: "#F5B83D",
  "accent-foreground": "#2B1D16",
  "accent-soft": "#FFF1D6",
  "accent-ink": "#8A5A00",
  success: "#1E6A47",
  "success-soft": "#DFF1E4",
  warning: "#9A5B00",
  "warning-soft": "#FBEED3",
  danger: "#A61E4D",
  "danger-foreground": "#FFFFFF",
  "danger-soft": "#FBE3EB",
  overlay: "#2B1D16",
};

/** @type {typeof light} */
const dark = {
  background: "#17120F",
  surface: "#211A16",
  "surface-raised": "#2B221D",
  "surface-muted": "#332822",
  border: "#3A2F28",
  "border-strong": "#857366",
  text: "#F7EEE4",
  "text-muted": "#C7B6A7",
  "text-subtle": "#AC9A8B",
  primary: "#FF7A55",
  "primary-pressed": "#FF9472",
  "primary-foreground": "#2A120A",
  "primary-soft": "#43221A",
  accent: "#F7C25A",
  "accent-foreground": "#2A1D10",
  "accent-soft": "#3A2C14",
  "accent-ink": "#F7C25A",
  success: "#86DCA9",
  "success-soft": "#17342A",
  warning: "#F0B550",
  "warning-soft": "#3A2A12",
  danger: "#FF7AA2",
  "danger-foreground": "#2A0E16",
  "danger-soft": "#45192A",
  overlay: "#000000",
};

/** Same in both schemes: the app icon, brand-mark tile and camera shutter. */
const fixed = {
  brand: "#E4572E",
  cream: "#FFF6EC",
};

module.exports = { light, dark, fixed };
