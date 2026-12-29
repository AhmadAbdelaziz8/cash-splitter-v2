/**
 * expo-router brings these along for drawer menus, which this app doesn't have.
 * Nothing in the JavaScript loads them, so keep their native code out of the APK.
 * Remove a line here before using that library.
 */
const unused = { platforms: { android: null } };

module.exports = {
  dependencies: {
    "react-native-gesture-handler": unused,
    "react-native-reanimated": unused,
    "react-native-worklets": unused,
  },
};
