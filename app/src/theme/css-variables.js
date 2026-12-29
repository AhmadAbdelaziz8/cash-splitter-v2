/**
 * Turns a palette into the `--color-<token>` CSS variables that the Tailwind
 * colours read as `rgb(var(--color-<token>) / <alpha-value>)`.
 */

/** "#FBF5EC" -> "251 245 236" */
const hexToChannels = (hex) =>
  [1, 3, 5].map((start) => parseInt(hex.slice(start, start + 2), 16)).join(" ");

/** @param {Record<string, string>} colors */
const toCssVariables = (colors) =>
  Object.fromEntries(
    Object.entries(colors).map(([name, hex]) => [
      `--color-${name}`,
      hexToChannels(hex),
    ])
  );

module.exports = { toCssVariables };
