const { withGradleProperties } = require("expo/config-plugins");

/**
 * Keeps the Android app small. Without these, one APK carries the native code
 * for four processors plus image formats the app never shows.
 *
 * ANDROID_ABI picks the processor: arm64-v8a (default, every phone sold in
 * years) or armeabi-v7a (old 32-bit phones).
 */
const properties = () => ({
  reactNativeArchitectures: process.env.ANDROID_ABI || "arm64-v8a",
  // Compress the native libraries inside the APK, so the download is smaller.
  "expo.useLegacyPackaging": "true",
  "android.enableMinifyInReleaseBuilds": "true",
  "android.enableShrinkResourcesInReleaseBuilds": "true",
  // Extra decoders for animated GIF and WebP. Android reads plain WebP itself.
  "expo.gif.enabled": "false",
  "expo.webp.enabled": "false",
});

module.exports = (config) =>
  withGradleProperties(config, (gradle) => {
    for (const [key, value] of Object.entries(properties())) {
      gradle.modResults = gradle.modResults.filter(
        (item) => item.type !== "property" || item.key !== key
      );
      gradle.modResults.push({ type: "property", key, value });
    }
    return gradle;
  });
