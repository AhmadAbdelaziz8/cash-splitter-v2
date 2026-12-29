/**
 * Cash Splitter's own icon set.
 *
 * Rules every glyph follows, so the set reads as one family:
 * - 24×24 grid, content inside a 2px safe margin (x and y from 3 to 21).
 * - Stroke only, drawn with a 2px round-cap, round-join line (set in `Icon`).
 * - Corners round at 2 on frames, 1 on small parts.
 * - A dot is a zero-length segment (`h.01`), so the round cap draws it.
 *
 * Each glyph is one SVG path `d` string.
 */
export const GLYPHS = {
  /** Brand mark and "receipt" everywhere: a ticket with a torn zigzag foot. */
  receipt:
    "M5 5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v15.5l-2.33-1.25-2.34 1.25-2.33-1.25-2.33 1.25-2.34-1.25L5 20.5z" +
    "M8.5 8h7M8.5 11.5h7M8.5 15h4",
  camera:
    "M3.5 9a2 2 0 0 1 2-2h1.75l1.5-2.25h6.5L16.75 7h1.75a2 2 0 0 1 2 2v8.5a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2z" +
    "M15.25 13a3.25 3.25 0 1 1-6.5 0a3.25 3.25 0 1 1 6.5 0",
  /** Two chasing arrows: switch camera, retake. */
  flip:
    "M5 12A7 7 0 0 1 18.06 8.5M18.89 5.41l-.83 3.09-3.09-.83" +
    "M19 12A7 7 0 0 1 5.94 15.5M5.11 18.59l.83-3.09 3.09.83",
  image:
    "M3.5 6a2 2 0 0 1 2-2h13a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2z" +
    "M3.5 16l4.5-4.5 7.5 7.5M13.5 16.5l2.5-2.5 4.5 4.5" +
    "M16.5 8.5h.01",
  /** Viewfinder corners with a scan line. */
  scan:
    "M3.5 8V6a2 2 0 0 1 2-2h2M16.5 4h2a2 2 0 0 1 2 2v2" +
    "M20.5 16v2a2 2 0 0 1-2 2h-2M7.5 20h-2a2 2 0 0 1-2-2v-2" +
    "M7.5 12h9",
  /** A four-point star with a small plus: the AI step. */
  sparkle:
    "M10.5 7c.6 3.7 2.8 5.9 6.5 6.5-3.7.6-5.9 2.8-6.5 6.5-.6-3.7-2.8-5.9-6.5-6.5 3.7-.6 5.9-2.8 6.5-6.5z" +
    "M18 3.5v5M15.5 6h5",
  pencil:
    "M5 15.5 15.8 4.7a1.8 1.8 0 0 1 2.55 0l.95.95a1.8 1.8 0 0 1 0 2.55L8.5 19 4 20z" +
    "M14 6.5l3.5 3.5",
  /** An arrow lifting out of a tray. */
  share:
    "M12 14.5v-11M8 7.5l4-4 4 4" +
    "M8 11H6.5a2 2 0 0 0-2 2v5.5a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2V13a2 2 0 0 0-2-2H16",
  /** An arrow dropping into a tray: the APK download. */
  download: "M12 3.5v11M8 10.5l4 4 4-4M4.5 14.5v4a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2v-4",
  link:
    "M10 14a4 4 0 0 0 5.66 0l3-3a4 4 0 0 0-5.66-5.66l-1 1" +
    "M14 10a4 4 0 0 0-5.66 0l-3 3a4 4 0 0 0 5.66 5.66l1-1",
  back: "M19.5 12h-15M10.5 6l-6 6 6 6",
  plus: "M12 4.5v15M4.5 12h15",
  close: "M6 6l12 12M18 6 6 18",
  check: "M4.5 12.5l5 5L19.5 7",
  trash:
    "M4 7h16M9.5 7V4.5a1 1 0 0 1 1-1h3a1 1 0 0 1 1 1V7" +
    "M6 7l.9 11.6a2 2 0 0 0 2 1.9h6.2a2 2 0 0 0 2-1.9L18 7" +
    "M10 11v5.5M14 11v5.5",
  alert:
    "M20.5 12a8.5 8.5 0 1 1-17 0a8.5 8.5 0 1 1 17 0" + "M12 7.5V13M12 16.5h.01",
  /** Wi-Fi arcs with a slash through them. */
  offline:
    "M4.5 10.5a10.5 10.5 0 0 1 15 0M8 14a5.5 5.5 0 0 1 8 0" +
    "M12 17.5h.01M4.5 4.5l15 15",
  clock: "M20.5 12a8.5 8.5 0 1 1-17 0a8.5 8.5 0 1 1 17 0" + "M12 7.5V12l3 2",
  /** One arrow round the clock: try again. */
  refresh: "M19.5 12a7.5 7.5 0 1 1-2.2-5.3" + "M17.3 3.2v3.5h-3.5",
  home: "M3.5 10.5 12 3.5l8.5 7V19a1.5 1.5 0 0 1-1.5 1.5h-3.5V15h-7v5.5H5a1.5 1.5 0 0 1-1.5-1.5z",
} as const;

export type IconName = keyof typeof GLYPHS;
