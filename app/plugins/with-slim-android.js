const {
  withAppBuildGradle,
  withGradleProperties,
} = require("expo/config-plugins");

/**
 * Keeps the Android app small. Without these, one APK carries the native code
 * for four processors plus scanners and image formats the app never uses.
 *
 * ANDROID_ABI picks the processor: arm64-v8a (default, nearly every phone in
 * use) or armeabi-v7a (old 32-bit phones).
 *
 * The camera switches only count because package.json builds expo-camera from
 * source (expo.autolinking.android.buildFromSource). Expo's prebuilt copy
 * always brings Google's barcode scanner along.
 */
const properties = () => ({
  reactNativeArchitectures: process.env.ANDROID_ABI || "arm64-v8a",
  // Compress the native libraries and the JavaScript inside the APK.
  "expo.useLegacyPackaging": "true",
  "android.enableBundleCompression": "true",
  "android.enableMinifyInReleaseBuilds": "true",
  "android.enableShrinkResourcesInReleaseBuilds": "true",
  // Extra decoders for animated GIF and WebP. Android reads plain WebP itself.
  "expo.gif.enabled": "false",
  "expo.webp.enabled": "false",
  "expo.camera.document-scanner-enabled": "false",
});

const withProperties = (config) =>
  withGradleProperties(config, (gradle) => {
    for (const [key, value] of Object.entries(properties())) {
      gradle.modResults = gradle.modResults.filter(
        (item) => item.type !== "property" || item.key !== key
      );
      gradle.modResults.push({ type: "property", key, value });
    }
    return gradle;
  });

const LOCALE_ANCHOR = "androidResources {";
const LOCALE_FILTER = 'localeFilters += ["en"]';

/** The app speaks English, so drop the libraries' 80 other languages. */
const withEnglishOnly = (config) =>
  withAppBuildGradle(config, (gradle) => {
    const { contents } = gradle.modResults;
    if (contents.includes(LOCALE_FILTER)) return gradle;
    if (!contents.includes(LOCALE_ANCHOR)) {
      throw new Error(`with-slim-android: "${LOCALE_ANCHOR}" not found`);
    }
    gradle.modResults.contents = contents.replace(
      LOCALE_ANCHOR,
      `${LOCALE_ANCHOR}\n        ${LOCALE_FILTER}`
    );
    return gradle;
  });

module.exports = (config) => withEnglishOnly(withProperties(config));
