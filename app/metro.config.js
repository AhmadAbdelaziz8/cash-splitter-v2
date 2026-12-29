const { getDefaultConfig } = require("expo/metro-config");
const { withNativeWind } = require("nativewind/metro");

const config = getDefaultConfig(__dirname);

// NativeWind v4 configuration
config.transformer.unstable_allowRequireContext = true;

// Add minification and optimization for Android builds
config.transformer.minifierConfig = {
  mangle: {
    keep_fnames: true,
  },
  output: {
    comments: false,
  },
};

// Note: don't set enableBabelRCLookup = false; it makes Metro skip babel.config.js,
// which drops the NativeWind JSX transform and every className style.
config.transformer.enableBabelRuntime = false;

// Disable source maps in production for smaller builds
if (process.env.NODE_ENV === "production") {
  config.transformer.enableBabelRuntime = false;
  config.serializer.createModuleIdFactory = () => (path) => {
    // Use shorter module IDs in production
    return path.replace(/.*[\\/]node_modules[\\/]/, "");
  };
}

module.exports = withNativeWind(config, { input: "./src/global.css" });
