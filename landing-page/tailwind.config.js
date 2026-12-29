// Build: npm run build:landing (writes tailwind.css, which is committed).
// Theme tokens live in styles.css as RGB channels (--c-<token>).
const tokens = [
  "background", "surface", "surface-raised", "surface-muted",
  "border", "border-strong",
  "text", "text-muted", "text-subtle",
  "primary", "primary-pressed", "primary-foreground", "primary-soft",
  "accent", "accent-foreground", "accent-soft", "accent-ink",
  "success", "success-soft", "warning", "warning-soft",
  "danger", "danger-foreground", "danger-soft",
  "overlay",
];
const token = (name) => `rgb(var(--c-${name}) / <alpha-value>)`;

/** @type {import('tailwindcss').Config} */
module.exports = {
  content: { relative: true, files: ["./index.html", "./main.js"] },
  darkMode: "media",
  future: { hoverOnlyWhenSupported: true },
  theme: {
    extend: {
      colors: {
        ...Object.fromEntries(tokens.map((name) => [name, token(name)])),
        brand: "#E4572E",
        cream: "#FFF6EC",
        // The contribute band is espresso in both themes.
        espresso: { DEFAULT: "#2B1D16", foreground: "#FBF5EC", muted: "#C7B6A7" },
      },
      fontFamily: {
        display: ['"Bricolage Grotesque"', "system-ui", "sans-serif"],
        sans: ['"Plus Jakarta Sans"', "system-ui", "sans-serif"],
      },
      fontSize: {
        hero: ["clamp(40px, 6vw, 60px)", { lineHeight: "1.02", letterSpacing: "-0.03em" }],
        heading: ["clamp(32px, 5vw, 40px)", { lineHeight: "1.1", letterSpacing: "-0.02em" }],
        "money-xl": ["44px", { lineHeight: "48px", letterSpacing: "-0.02em" }],
        overline: ["12px", { lineHeight: "16px", letterSpacing: "0.1em" }],
      },
      borderRadius: { lg: "22px", xl: "28px" },
      boxShadow: { pop: "var(--shadow-pop)" },
    },
  },
};
