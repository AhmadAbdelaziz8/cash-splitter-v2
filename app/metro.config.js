const { getDefaultConfig } = require("expo/metro-config");
const { withNativeWind } = require("nativewind/metro");

const config = getDefaultConfig(__dirname);

// Keep Expo's transformer defaults. Setting enableBabelRCLookup = false makes Metro
// skip babel.config.js, which drops the NativeWind JSX transform and every className style.
// inlineRem 16 keeps native sizes equal to web: h-11 is 44px, px-5 is 20px.
module.exports = withNativeWind(config, {
  input: "./src/global.css",
  inlineRem: 16,
});
