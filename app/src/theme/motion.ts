/** Motion tokens (docs/design/theme.md, section 5.6). */
export const MOTION = {
  pressScale: 0.97,
  shutterPressScale: 0.92,
  pressDurationMs: 120,
  /** Shared by the scan line and the skeleton pulse. */
  loopDurationMs: 1400,
  sheetSpring: { damping: 18 },
  stampFromScale: 1.15,
} as const;
