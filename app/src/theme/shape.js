/**
 * Corner radii and border widths (docs/design/theme.md, sections 5.1 and 5.2).
 * The tile-* radii are the icon-tile squircles: 36 brand mark, 44 tile, 88 tile.
 */

const borderRadius = {
  none: "0px",
  xs: "8px",
  sm: "12px",
  field: "14px",
  md: "16px",
  lg: "22px",
  xl: "28px",
  full: "9999px",
  "tile-sm": "11px",
  tile: "14px",
  "tile-lg": "26px",
};

/** `border-control`: the 1.5px outline on inputs, checkboxes and secondary buttons. */
const borderWidth = {
  control: "1.5px",
};

module.exports = { borderRadius, borderWidth };
