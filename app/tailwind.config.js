const { black, white } = require("tailwindcss/colors");
const { toCssVariables } = require("./src/theme/css-variables");
const { light, dark, fixed } = require("./src/theme/palette");
const { borderRadius, borderWidth } = require("./src/theme/shape");
const { fontFamily, fontSize } = require("./src/theme/typography");

// Every theme colour reads its CSS variable, so one class works in both schemes.
const token = (name) => `rgb(var(--color-${name}) / <alpha-value>)`;
const themeColors = Object.fromEntries(
  Object.keys(light).map((name) => [name, token(name)])
);

/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{js,jsx,ts,tsx}"],
  // NativeWind throws on web with the default "media". Colours switch through CSS variables, not `dark:`.
  darkMode: "class",
  presets: [require("nativewind/preset")],
  theme: {
    // Replaced, not extended: only theme tokens exist as classes.
    colors: {
      transparent: "transparent",
      current: "currentColor",
      black,
      white,
      ...fixed,
      ...themeColors,
    },
    fontFamily,
    fontSize,
    borderRadius,
    extend: { borderWidth },
  },
  plugins: [
    // ThemeRoot sets the variables with vars(); these :root defaults cover what
    // renders outside it, such as React Native Web's Modal portal.
    ({ addBase }) =>
      addBase({
        ":root": toCssVariables(light),
        "@media (prefers-color-scheme: dark)": {
          ":root": toCssVariables(dark),
        },
      }),
  ],
};
