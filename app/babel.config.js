// babel-preset-expo already adds the worklets (Reanimated) plugin, and Metro
// resolves the "@/*" alias from tsconfig.json paths.
module.exports = function (api) {
  api.cache(true);
  return {
    presets: [
      ["babel-preset-expo", { jsxImportSource: "nativewind" }],
      "nativewind/babel",
    ],
  };
};
