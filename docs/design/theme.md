# Cash Splitter design system: "Supper Club"

This file is the single source of truth for how Cash Splitter looks, on all three surfaces: the mobile app, the share page and the landing page. If code and this file disagree, this file wins. Change this file first, then the code.

---

## 1. Concept

Cash Splitter is for the end of a long dinner with friends, not for a bank. The look borrows from the table and from the restaurant ticket:

- **Cream linen** background instead of white.
- **Persimmon** (a chilli red-orange) for every primary action.
- **Saffron** for the "your share" moment.
- **Basil green** only for the money that lands on you (grand total, your share, your part of an item).
- **Espresso** ink for text.

The receipt itself shows up in exactly three motifs, and nowhere else:

1. **Perforation**: a scalloped top edge on the tear-off totals sheet (app) and the Your share ticket (web).
2. **Dashed divider**: one dashed line, only directly above a Total.
3. **Tilt -6deg**: only on the hero receipt tile, the empty-state tile and the success stamp.

Items always sit on **one receipt card** with hairline rows, never a stack of floating tiles. Headings and amounts use Bricolage Grotesque (a confident, slightly quirky grotesque with real tabular figures). Everything else uses Plus Jakarta Sans. The fun comes from warmth, three small tilts and one stamp, never from cartoon art.

Hierarchy rules that keep the colour from getting noisy:

- One filled (persimmon) CTA per screen.
- Green means "money you owe" and nothing else. Item prices in lists are ink, so red and green never sit side by side in a list.
- Saffron is a background tint (accent-soft) or an icon tile, never body text.
- Brand persimmon `#E4572E` is for the app icon, the brand-mark tile and the camera shutter only. It is never text.

---

## 2. Tokens

### 2.1 Where colours live

- `app/src/theme/palette.js` (CommonJS) is the only file in the app with hex values. It exports `{ light, dark, fixed }`.
- Every value is 6-digit hex. Alpha is applied in the class (`bg-overlay/55`, `bg-black/45`), never baked into a token.
- The web pages copy the same values into CSS custom properties (section 9). Keep all three in sync by hand; this table is the reference.
- No hex literal in any feature file, component or screen. Ionicons `color`, `ActivityIndicator color` and `placeholderTextColor` read hex from `useThemeColors()`.

### 2.2 Theme tokens (switch with light/dark)

| Token | Light | Dark | Use |
|---|---|---|---|
| `background` | `#FBF5EC` | `#17120F` | Screen background (the tablecloth) |
| `surface` | `#FFFDF9` | `#211A16` | Cards, receipt card, preview bar |
| `surface-raised` | `#FFFFFF` | `#2B221D` | Sheets, totals sheet, secondary buttons, icon buttons |
| `surface-muted` | `#F5EBDD` | `#332822` | Input fill, qty badge, skeleton, link card, pressed rows, disabled buttons |
| `border` | `#E8DCCB` | `#3A2F28` | Decorative only: card edges, hairline dividers |
| `border-strong` | `#8C7560` | `#857366` | Every control outline: inputs, checkbox, secondary buttons, stepper, grabber, dashed divider |
| `text` | `#2B1D16` | `#F7EEE4` | Primary text, item prices |
| `text-muted` | `#6A574A` | `#C7B6A7` | Secondary text, labels, body copy under titles |
| `text-subtle` | `#7A6657` | `#AC9A8B` | Captions, placeholders, numerals, `$` adornments. Lowest tone allowed for text |
| `primary` | `#BE3B23` | `#FF7A55` | Filled CTA, ghost text, focus ring, checked checkbox, stamp |
| `primary-pressed` | `#A3311C` | `#FF9472` | Pressed filled CTA |
| `primary-foreground` | `#FFFFFF` | `#2A120A` | Label/icon on `primary` |
| `primary-soft` | `#FDEAE2` | `#43221A` | Tinted icon button, value chips, selected row (web), ghost pressed, stamp fill |
| `accent` | `#F5B83D` | `#F7C25A` | Saffron: scan line, highlighter on landing |
| `accent-foreground` | `#2B1D16` | `#2A1D10` | Text on `accent` |
| `accent-soft` | `#FFF1D6` | `#3A2C14` | Your share ticket, accent icon tiles |
| `accent-ink` | `#8A5A00` | `#F7C25A` | Icon on accent-soft, YOUR SHARE overline |
| `success` | `#1E6A47` | `#86DCA9` | Money you owe (grand total, Your share, your part). Also success icons |
| `success-soft` | `#DFF1E4` | `#17342A` | Success icon tile |
| `warning` | `#9A5B00` | `#F0B550` | Receipt-total mismatch chip text |
| `warning-soft` | `#FBEED3` | `#3A2A12` | Warning chip / warning tile |
| `danger` | `#A61E4D` | `#FF7AA2` | Errors, delete press state, field error border |
| `danger-foreground` | `#FFFFFF` | `#2A0E16` | Text on `danger` |
| `danger-soft` | `#FBE3EB` | `#45192A` | Danger tile, trash pressed |
| `overlay` | `#2B1D16` | `#000000` | Sheet backdrop. Always used as `bg-overlay/55` |

Danger is a berry red (hue about 340°), deliberately apart from persimmon (hue about 9°), so Save and Delete never look alike. Deletes go through the native `Alert` and a quiet trash icon, so a filled danger button is rare.

There is no separate `money` token: money is `success`, so the app has exactly one green.

### 2.3 Fixed tokens (same in both themes)

Put these in `palette.fixed` and in `tailwind.config.js` as plain colours (no CSS variable).

| Token | Hex | Use |
|---|---|---|
| `brand` | `#E4572E` | App icon tile, brand-mark tile, shutter disk, capturing dot |
| `cream` | `#FFF6EC` | Glyph on brand, shutter ring |
| `black` / `white` | Tailwind defaults | Camera glass (`bg-black/45`, `bg-black/55`), camera icons |

---

## 3. Theme plumbing (app)

Files in `app/src/theme/`:

- `palette.js`: `module.exports = { light: {...}, dark: {...}, fixed: {...} }`, keys exactly as in section 2.
- `tailwind.config.js` (app root) requires the palette and maps every theme key with one helper:

```js
const { light, fixed } = require("./src/theme/palette");
const token = (name) => `rgb(var(--color-${name}) / <alpha-value>)`;
const colors = Object.fromEntries(Object.keys(light).map((k) => [k, token(k)]));
// theme.extend: { colors: { ...colors, ...fixed }, fontFamily, fontSize, borderRadius }
```

- `theme-vars.ts`: `hexToChannels("#FBF5EC") -> "251 245 236"` and `themeVars = { light: vars({...}), dark: vars({...}) }` using NativeWind's `vars`, with keys `--color-<token>`.
- `use-theme-colors.ts`: returns the active palette's hex object, for Ionicons, `ActivityIndicator` and `placeholderTextColor`.
- `navigation-theme.ts`: builds the expo-router `ThemeProvider` theme (background, card = background, text, border, primary) from the palette.
- `shadows.ts`: the three shadow strings (section 5.3) plus `useShadow(name)` that returns `{ boxShadow }` in light and `undefined` in dark.
- `ThemeRoot.tsx`: reads the scheme from `lib/hooks/use-color-scheme`, renders `<ThemeProvider value={navigationTheme}><View style={themeVars[scheme]} className="flex-1 bg-background">`, and sets `<StatusBar style="auto" />`.

Rules:

- Colour switching happens only through the variables. Do not write `dark:` classes. The only scheme-dependent code is `useShadow` and `useThemeColors`.
- Stack `contentStyle` uses `useThemeColors().background` so there is no white flash.
- React Compiler is on: no hand-written `useMemo` / `useCallback` in touched files. Remove the existing ones there.
- Every variant map is `const VARIANTS = { ... } as const`. No switch functions.
- `Pressable` everywhere. No `TouchableOpacity`.

---

## 4. Typography

### 4.1 Fonts

Two families, six files, loaded with `useFonts` in `app/src/app/_layout.tsx`. Call `SplashScreen.preventAutoHideAsync()` at module scope and `SplashScreen.hideAsync()` once fonts are loaded. This replaces the current hide-splash effect and its `console.error`.

| Package | Exports to load |
|---|---|
| `@expo-google-fonts/bricolage-grotesque` (0.4.x) | `BricolageGrotesque_700Bold`, `BricolageGrotesque_800ExtraBold` |
| `@expo-google-fonts/plus-jakarta-sans` (0.4.x) | `PlusJakartaSans_400Regular`, `PlusJakartaSans_500Medium`, `PlusJakartaSans_600SemiBold`, `PlusJakartaSans_700Bold` |

Install with `npx expo install`. Both families have a real `tnum` feature.

### 4.2 Family keys (tailwind `fontFamily`)

On Android `fontWeight` does not pick a custom font file, so each weight is its own family. **Never use `font-bold`, `font-semibold` or `fontWeight`.**

| Class | Font file |
|---|---|
| `font-display` | `BricolageGrotesque_800ExtraBold` |
| `font-heading` | `BricolageGrotesque_700Bold` |
| `font-sans` | `PlusJakartaSans_400Regular` |
| `font-sans-medium` | `PlusJakartaSans_500Medium` |
| `font-sans-semibold` | `PlusJakartaSans_600SemiBold` |
| `font-sans-bold` | `PlusJakartaSans_700Bold` |

### 4.3 Scale

All `fontSize` tokens are px strings, for example `body: ["16px", { lineHeight: "24px" }]`, because NativeWind's native rem is 14. Letter spacing is in px too.

| Variant | Size / line | Tracking | Family | Used for |
|---|---|---|---|---|
| `display` | 40 / 44 | -1px | display | Home title |
| `title-lg` | 28 / 34 | -0.5px | heading | "Got a receipt?", success, error, permission titles |
| `title` | 22 / 28 | -0.3px | heading | Screen header, sheet titles, "Total" label |
| `headline` | 17 / 24 | 0 | sans-semibold | Step titles |
| `body` | 16 / 24 | 0 | sans | Body copy |
| `body-medium` | 16 / 22 | 0 | sans-medium | Item names, input text |
| `callout` | 15 / 22 | 0 | sans-medium | Totals labels, step descriptions |
| `label` | 16 / 20 | 0.1px | sans-bold | Buttons md |
| `label-lg` | 17 / 22 | 0.1px | sans-bold | Buttons lg |
| `caption` | 13 / 18 | 0.1px | sans-medium | Hints, "2 × $4.50", link text, chips |
| `overline` | 12 / 16 | 1.2px, uppercase | sans-bold | HOW IT WORKS, YOUR SHARE, WHOLE BILL, READY |
| `money-xl` | 44 / 48 | -1px | display | Web Your share |
| `money-lg` | 28 / 32 | -0.6px | display | Grand total |
| `money` | 17 / 22 | -0.2px | heading | Item line totals |
| `money-sm` | 15 / 20 | 0 | sans-semibold | Breakdown rows, value chips |

### 4.4 AppText and Money

- `<AppText variant tone>` is the only place that combines family + size + colour classes. `variant` maps to e.g. `"font-display text-display"`; `tone` is `text | muted | subtle | primary | success | warning | danger | accent-ink | primary-foreground`. Screens never stack raw font/size/colour classes.
- `<Money value size tone>`: `size = sm | md | lg | xl` (maps to `money-sm`, `money`, `money-lg`, `money-xl`), `tone = text | money | muted` (`money` = `text-success`).
  - Formats through one shared `formatMoney(value)` in `lib/utils`. Delete every inline `` `$${x.toFixed(2)}` ``.
  - Always sets `style={{ fontVariant: ["tabular-nums"] }}`.
  - At `lg` and `xl` the `$` is a separate Text at 60% size in `text-muted`, top-aligned. At `sm`/`md` it is inline.
  - Amounts are right-aligned in rows.
- Pure helpers `describeTax(tax)` and `describeService(service)` in `lib/utils` produce the totals labels and values. They replace `renderTotalRow` and its `useMemo`s.

---

## 5. Shape, depth, spacing, motion

### 5.1 Radii (`borderRadius` tokens)

| Token | px | Use |
|---|---|---|
| `xs` | 8 | Qty badge, skeleton bars, tiny chips |
| `sm` | 12 | Value chips |
| `field` | 14 | Inputs |
| `md` | 16 | Link card, callouts, tip box |
| `lg` | 22 | Cards, receipt card, photo frame |
| `xl` | 28 | Hero card, sheets, totals sheet top corners |
| `full` | 9999 | Every button, icon button, chip, stepper |

Icon tiles are squircles: 44 at radius 14, 88 at radius 26, 36 brand mark at radius 11.

### 5.2 Borders

- Cards: 1px `border` in both themes.
- Rows inside the receipt card: `StyleSheet.hairlineWidth` in `border`, inset 16 from the left (FlatList `ItemSeparatorComponent`).
- Controls (inputs, checkbox, secondary buttons, stepper buttons): 1.5px `border-strong`. The plain `border` never marks a control by itself.
- Focus: 2px `primary`. Error: 2px `danger`.

### 5.3 Shadows (light only)

Defined once in `src/theme/shadows.ts` as RN `boxShadow` strings (New Architecture renders them on Android 9+ too). Applied only by Card (hero/receipt), Button (`elevated`) and Sheet, through `useShadow`, which returns `undefined` in dark mode. No `shadow-*` Tailwind classes anywhere.

| Name | Value | Where |
|---|---|---|
| `card` | `0 4px 12px rgba(90,58,34,0.08)` | Hero card, receipt card. Never on rows |
| `pop` | `0 8px 16px rgba(190,59,35,0.28)` | The one elevated CTA per screen |
| `sheet` | `0 -6px 20px rgba(90,58,34,0.10)` | Totals sheet, modal sheets |

In dark mode depth comes from `background` → `surface` → `surface-raised` plus the border.

### 5.4 Receipt motifs (exactly three)

1. **`<Perforation />`** (`src/components/ui/Perforation.tsx`): an absolute row at `top: -3`, `left: 0`, `right: 0`, height 6, `flex-row`, `gap: 4`, `overflow-hidden`, of about 60 dots (6×6, `rounded-full`, `bg-background`). It bites half-circles out of the top edge. Only on the totals sheet, which always sits directly on `bg-background`.
2. **`<DashedDivider />`**: a `flex-row overflow-hidden` row of 6×1.5 Views in `border-strong` with 4px gaps (about 80 segments, clipped). Built from Views because RN cannot dash a single side. Only directly above a Total.
3. **Tilt**: `transform: [{ rotate: "-6deg" }]`, via IconTile's `tilt` prop and the Stamp. Only the hero tile, empty-state tile and stamp.

### 5.5 Spacing (4pt grid)

- Screen gutter 20 (`px-5`). Card padding 20 (`p-5`), hero card 24.
- Receipt rows `px-4 py-3.5`, `min-h-16` (64).
- 12 between stacked buttons, 32 between sections, sheet padding 24.
- Touch targets ≥ 44 (`hitSlop` on smaller visuals).
- Content `max-w-[560px] w-full self-center` on tablet and web.
- Bottom bars: `pb` = safe-area inset + 12 (or + 16 where noted).

### 5.6 Motion (Reanimated 4)

- Pressables scale to 0.97 over 120ms. Shutter disk scales to 0.92.
- Sheets slide up (spring, damping 18).
- Loading: scan line and skeleton pulse share one 1.4s loop.
- Stamp springs from scale 1.15 to 1 on mount.
- `useReducedMotion()`: all of it becomes static (skeleton at full opacity, scan line parked at 50%, no spring, sheets plain slide).

---

## 6. Components (`app/src/components/ui/`)

One component per file. Primitives: `AppText`, `Money`, `Button`, `IconButton`, `Card`, `IconTile`, `Field`, `Sheet`, `ValueChip`, `StatusChip`, `Perforation`, `DashedDivider`, `EmptyState`, `LoadingState`, `StatusView`, `Stamp`. Feature-specific pieces (ItemRow, TotalRow, camera controls) stay in their feature folder.

### Button

Props: `variant`, `size` (`md` h-12 / `lg` h-14), `icon` (leading Ionicon 20, gap 8), `loading`, `loadingText`, `fullWidth`, `elevated`. Always `rounded-full`, `px-6`, label in `label` / `label-lg`.

| Variant | Rest | Pressed | Label |
|---|---|---|---|
| `primary` | `bg-primary` | `bg-primary-pressed` | `text-primary-foreground` |
| `secondary` | `bg-surface-raised` + 1.5px `border-strong` | `bg-surface-muted` | `text-text` |
| `ghost` | transparent | `bg-primary-soft` | `text-primary` |
| `destructive` | `bg-danger` | same + scale | `text-danger-foreground` |

- `elevated` adds the `pop` shadow (primary only, one per screen).
- Disabled: `bg-surface-muted`, `text-text-subtle`, no border, no shadow. **Never opacity.**
- Loading: `ActivityIndicator` in the label hex replaces the icon, label becomes `loadingText`, width stays fixed.

### IconButton

44 circle, icon 20, **`accessibilityLabel` is a required prop**.

| Variant | Look |
|---|---|
| `neutral` | `bg-surface-raised`, 1px `border`, icon `text-muted` |
| `tinted` | `bg-primary-soft`, icon `primary` |
| `quiet` | transparent, icon `text-subtle`; pressed `bg-danger-soft` + icon `danger` (row trash) |
| `glass` | `bg-black/45`, white icon 24, size 48 (camera only) |

### Card

`bg-surface rounded-lg border border-border p-5` + `card` shadow. `hero` = `rounded-xl p-6`. `flush` = `p-0 overflow-hidden` (lists).

### IconTile

Tones and colours:

| Tone | Background | Icon |
|---|---|---|
| `primary` | `primary-soft` | `primary` |
| `accent` | `accent-soft` | `accent-ink` |
| `success` | `success-soft` | `success` |
| `warning` | `warning-soft` | `warning` |
| `danger` | `danger-soft` | `danger` |
| `neutral` | `surface-muted` | `text-muted` |
| `solid` | `primary` | `primary-foreground` |

Sizes `md` 44 (icon 22) and `lg` 88 (icon 40). `tilt` rotates -6deg.

### Field

- Label: `caption` in `font-sans-semibold text-text-muted`, `mb-2`.
- Input: `h-[52px] rounded-field bg-surface-muted border-[1.5px] border-border-strong px-4`, text `body-medium text-text`, placeholder `text-subtle` hex.
- Focus (state inside Field): `bg-surface-raised`, 2px `border-primary`.
- Adornments: `prefix="$"` (price/service), `suffix="%"` (tax), both `text-subtle`. Numeric fields: `keyboardType="decimal-pad"`, right-aligned, tabular-nums.
- Error: 2px `border-danger` + a `caption` line in `danger`.

### Sheet

One shell for `ItemEditModal`, `TaxEditModal`, `ServiceEditModal`; each only passes `title`, fields and `onSave`.

- `Modal` (transparent, slide) over a `bg-overlay/55` backdrop Pressable that closes, inside `KeyboardAvoidingView`.
- Panel: `bg-surface-raised rounded-t-xl p-6`, `pb` = inset + 16, `sheet` shadow.
- Grabber 36×4 `rounded-full bg-border-strong` centred, `mb-4`.
- Header: title (`title`) + neutral close IconButton. Fields at `gap-4`.
- Footer row `gap-3`: secondary Cancel (`flex-1`), primary Save (`flex-[1.4]`).
- Width ≥ 600: centred card, `max-w-[420px]`, `rounded-xl` on all corners, fade.

### ValueChip

Editable amount in the totals sheet: Pressable `flex-row items-center gap-1.5 bg-primary-soft rounded-sm px-2.5 py-1.5`, value as `Money sm tone text`, pencil 14 in `primary`. `hitSlop` 8, `accessibilityLabel` ("Edit tax" / "Edit service charge").

### StatusChip

`rounded-full px-3 py-1.5`, `caption` in `font-sans-bold`, tone = `-soft` background + solid text, optional leading icon 14. Example: warning, `alert-circle`, "Receipt total $48.20".

### EmptyState

Inside the receipt card, `py-10 items-center`: 88 accent IconTile with `tilt` (`receipt-outline`), title (`title`, mt-5), body `text-muted` centred `max-w-[280px]`, primary md Button with `add` icon.

### LoadingState

- 88 accent IconTile with a 2px `bg-primary` scan line sweeping top to bottom.
- Title + body `text-muted` below.
- A flush Card with 4 skeleton rows: 32 badge block, name bar at 55–75% width, 48px price bar, all `bg-surface-muted rounded-xs`, opacity pulsing 0.45 ↔ 1.
- Reduced motion: static, plus a small primary `ActivityIndicator`.

### StatusView

Shared by ProcessingErrorView, the preview error, ShareErrorState and the camera permission view. Props: `tone`, `icon`, `title`, `message`, `tip?`, `actions`.

- Centred, `max-w-[340px]`: 88 IconTile in its tone, `title-lg` (mt-6), message `body text-muted` (mt-2).
- Tip: `bg-surface-muted rounded-md p-4 flex-row gap-3`, `bulb-outline` 18 in `text-subtle`, `caption text-muted`.
- Actions stacked full width, `gap-3`: primary lg, secondary lg, ghost.
- The error COPY map stays. `TONES` becomes a lookup from error type to IconTile tone. The blue/green/slate button rainbow is deleted.

### Stamp (share success)

104 circle rotated -6deg: `bg-primary-soft`, 2px `border-primary`, plus an inner 1px **dashed** ring in `primary` inset 6 (a full-border dash is safe on RN). Inside: `checkmark` 36 in `primary` over `overline` "READY" in `primary`. Springs in (static under reduced motion).

### Camera controls (fixed colours)

- Glass circles: IconButton `glass` (48, `bg-black/45`, white icon 24).
- Shutter: 80 ring with a 4px `border-cream`, 62 inner disk `bg-brand`; pressed disk scales to 0.92. Capturing: disk shrinks to 28 and a white `ActivityIndicator` shows. Not ready: ring and disk at 40% via `bg-brand/40`, `border-cream/40`.
- Gallery: 52 glass circle, `images-outline`.
- Hint chip: `rounded-full bg-black/55 px-3 py-1.5`, white `caption`. Capturing chip adds a 6px `bg-brand` dot.
- Bottom scrim: 160px of stacked translucent black Views (`bg-black/10` → `/40`), no new dependency.

---

## 7. Screens

### Global

- Root `SafeAreaView` / Stack `contentStyle` use `background`. No `bg-white` anywhere.
- StatusBar `auto`; camera forces `light`.
- Replace the `(tabs)` group with a plain Stack route `src/app/index.tsx`.
- Delete: `lib/constants/colors.ts`, `lib/hooks/use-theme-color.ts`, `components/ThemedText.tsx`, `components/ThemedView.tsx`, `components/TabBarBackground.tsx`, `components/IconSymbol.tsx`, the old `components/Button.tsx`, every `CAMERA_DEBUG` / `PREVIEW_DEBUG` / ImagePreview `console.log`, and the permission debug line.
- Copy stays as written. Only tweak: totals labels lose trailing colons ("Subtotal", not "Subtotal:").

### Home

- `ScrollView bg-background`, content `px-5 pt-6 pb-10 max-w-[560px] self-center w-full`.
- **HomeHeader**: 36 brand-mark tile (`bg-brand`, radius 11, cream glyph) beside "Cash Splitter" in `display`; tagline `body text-muted` below (mt-2).
- **ScanSection**: hero Card (mt-8), left-aligned:
  - 88 accent IconTile with `tilt` (`receipt-outline`) with a 36 `bg-primary` circle holding a white `scan` icon overlapping its bottom-right corner.
  - "Got a receipt?" `title-lg` (mt-5), body `text-muted` (mt-2).
  - Full-width lg primary `elevated` Button "Scan a receipt", `camera-outline` (mt-6).
- **HowItWorks** (mt-8):
  - `overline` "HOW IT WORKS" in `text-muted`, subtitle `callout text-muted`.
  - ONE Card (`flush`) with 4 StepRows split by inset hairlines. Row: `p-4 flex-row gap-4`, 44 IconTile, column with title (`headline`) and description (`callout text-muted`), numeral "01"–"04" in `font-heading` 13 `text-subtle` top-right.
  - Tile tones in order: `primary`, `accent`, `success`, `solid` (the payoff).
  - `FEATURES.map` keyed by title. Two columns at md and up.

### Camera

- Full-bleed `CameraView` on black.
- Top: glass back (`arrow-back`) and flip (`camera-reverse-outline`), top inset + 12, sides 20.
- Bottom: hint chip, then row: gallery left, shutter centred, 52 spacer right. `pb` = inset + 24, over the scrim.
- Permission: StatusView (primary tile `camera-outline`, existing title/body), primary lg "Allow camera" (`camera-outline`), ghost "Open Settings".
- Loading permissions: centred primary `ActivityIndicator` on `bg-background`.

### Preview (follows the theme)

- `bg-background`. Photo frame: `flex-1 m-5 rounded-lg overflow-hidden border border-border bg-surface-muted`, `resizeMode="contain"`.
- Image loading: primary `ActivityIndicator` + `caption text-muted`. Failed: neutral IconTile `image-outline` + caption.
- PreviewActions: `bg-surface border-t border-border px-5 pt-4`, `pb` = inset + 12, `flex-row gap-3`: secondary "Retake" (`camera-reverse-outline`, `flex-1`), primary `elevated` "Use this photo" (`checkmark`, `flex-[1.4]`, loading).
- No-photo: StatusView `danger`.

### Edit items

- Header on `bg-background` (no bar, no border), `px-5`, `pt` = inset + 8, `pb-3`, three columns:
  - neutral IconButton back ("Go back");
  - centre: "Check your items" (`title`) + `caption text-subtle` "{n} items";
  - tinted IconButton `add` ("Add item").
- Body: a flush receipt Card at `mx-5` containing the FlatList of ItemRows, `contentContainerStyle` bottom padding so the last row clears the sheet. Empty: EmptyState inside the card.
- **ItemRow** (feature component): Pressable that opens the item sheet, `min-h-16 px-4 py-3.5 flex-row items-center gap-3`, pressed `bg-surface-muted`.
  - Left: qty badge 32×32 `rounded-xs bg-surface-muted`, "2×" in `caption font-sans-bold text-muted`, tabular.
  - Middle (`flex-1`): name `body-medium` (2 lines max); when qty > 1, `caption text-subtle` "2 × $4.50".
  - Right: `Money md tone text`, then quiet IconButton `trash-outline` ("Delete {name}"), which confirms with the native Alert.
  - No pills, no coloured blocks.
- **ReceiptTotalsSheet** (the tear-off ticket): `bg-surface-raised rounded-t-xl px-6 pt-5`, `pb` = inset + 12, `<Perforation />` on top, `sheet` shadow (dark: `border-t border-border` instead).
  - Rows via **TotalRow** (`label`, `value`, `onEdit?`), `h-9 flex-row items-center justify-between`: label `callout text-muted`, value `Money sm tone text`, or a ValueChip when `onEdit` is set (tax, service). Labels from `describeTax` / `describeService`.
  - Mismatch: warning StatusChip "Receipt total $x" with `alert-circle`.
  - `<DashedDivider />` (`my-3`), then "Total" (`title`) left and `Money lg tone money` right.
  - Full-width lg primary `elevated` "Get share link" (`link-outline`, loading/loadingText), mt-4. Disabled when there are no items.
- Sheets: Item = name Field, then price (`$`) and qty side by side `gap-3`. Tax = `%` Field. Service = `$` Field.
- Loading: LoadingState "Reading your receipt…" / "This takes a few seconds."
- Error: StatusView with primary (Try again / Retake photo), secondary "Add items by hand" (`create-outline`), and for retake errors a ghost "Try again".

### Share link

- One `px-6` at screen level (remove the doubled `px-5` in the state components).
- Success, centred column `max-w-[400px]`:
  - Stamp, then "Your link is ready" `title-lg` (mt-6), body `text-muted` centred (mt-2).
  - Link card (mt-8): `w-full h-14 bg-surface-muted rounded-md px-4 flex-row items-center gap-3`, `link-outline` 18 `text-subtle`, URL in `caption text-text` (`numberOfLines={1}`, `ellipsizeMode="middle"`, `selectable`). Replaces the horizontal ScrollView.
  - Actions pinned to the bottom (`pb` = inset + 16, `gap-3`): primary `elevated` lg "Share link" (`share-social-outline`), secondary lg "Done".
- Error: StatusView `danger` (`link-outline`) with a secondary Button.

---

## 8. App icon and splash

- **Icon**: cream `#FFF6EC` split-receipt glyph (a receipt cut by a diagonal zigzag) on a persimmon `#E4572E` squircle. Retires emerald `#10B981`. Regenerate `assets/images/appIcon.png` (1024²), `splash-icon.png` (glyph only, transparent) and `static-web/appIcon.svg`. Keep the glyph inside the central 66% for the adaptive icon safe zone.
- `app.json`:
  - `android.adaptiveIcon.backgroundColor`: `#E4572E` (foreground = glyph on transparent).
  - `expo-splash-screen`: `backgroundColor` `#FBF5EC`, `dark: { backgroundColor: "#17120F" }`. Use a glyph image that reads on both (persimmon tile with cream glyph).

---

## 9. Web

### 9.1 Shared (both pages)

- CSS custom properties copied from section 2: `:root { --background: #FBF5EC; ... }` and `@media (prefers-color-scheme: dark) { :root { ... } }`, plus `color-scheme: light dark`. Names match the app tokens (`--surface-raised`, `--text-muted`, `--success`, ...).
- Landing page only also declares channel vars (`--c-surface: 255 253 249`) for Tailwind alpha.
- `<meta name="theme-color" content="#FBF5EC" media="(prefers-color-scheme: light)">` and `content="#17120F"` for dark.
- One font link: `https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,700;12..96,800&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap`. Poppins goes.
- `body { font-family: "Plus Jakarta Sans", system-ui, sans-serif; background: var(--background); color: var(--text); -webkit-font-smoothing: antialiased; }`
- `.num { font-family: "Bricolage Grotesque", system-ui; font-variant-numeric: tabular-nums; }` on every amount.
- `:focus-visible { outline: 2px solid var(--primary); outline-offset: 2px; }`
- Hover rules only inside `@media (hover: hover)`. Animations off under `prefers-reduced-motion: reduce`.
- Emojis go from headings and buttons. That is the only copy change.

### 9.2 Share page (`static-web`)

`styles.css` is rebuilt around the tokens with BEM-ish class names: no sky/gray hex, no duplicate media blocks, no white container card, no `100vh`, no inner `max-height` scroll box, no `translateY` hover.

- `main`: `max-width: 560px; margin: 0 auto; padding: 20px 20px 180px`.
- Header: 28px brand-mark tile (`#E4572E`, radius 9, cream glyph) + "Cash Splitter" in Bricolage 700 20.
- `h2` "What did you have?": Bricolage 700 28/34, `letter-spacing: -0.02em`. Intro 15px `--text-muted`.
- Quick actions: two 36px pills "Select all" / "Clear": `--surface-raised`, 1.5px `--border-strong`, Jakarta 600 14, hover `--surface-muted`.
- Service-people input: 48px, `--surface-muted`, 1.5px `--border-strong`, radius 14, `.num`; focus 2px `--primary`.
- **Items**: ONE receipt card (`--surface`, 1px `--border`, radius 22, card shadow in light) with hairline rows inset 16.
  - Each row is a `<label>` grid `24px 1fr auto auto`, `min-height: 64px`, `padding: 12px 16px`, `gap: 12px`: checkbox | name (Jakarta 500 16) + caption "$12.00" or "$12.00 · split 3 ways" (13px `--text-subtle`) | stepper | your part (`.num` 700 17 `--success`, right-aligned).
  - Unchecked part shows "—" in `--text-subtle`.
  - Selected row: `background: var(--primary-soft)` to the card edges; its caption switches to `--text-muted`.
  - Checkbox: 24px, radius 8, 1.5px `--border-strong`; checked = `--primary` fill with a `--primary-foreground` SVG check (CSS mask).
  - Stepper: `--surface-muted` pill, 32px round −/+ buttons (`--surface-raised`, 1.5px `--border-strong`, active `--primary-soft`), count in Jakarta 700 tabular, `min-width: 2ch`. Disabled (`--text-subtle`, no border) while unchecked.
  - Under 400px the stepper drops to a second row under the name.
- **Your share ticket**: `position: sticky; bottom: 12px` inside `main`.
  - `--accent-soft` background, radius 22, `padding: 22px 24px 20px`.
  - Scalloped top: `-webkit-mask: radial-gradient(circle at 5px 0, #0000 3.5px, #000 4px) 0 0 / 10px 100% repeat-x;` (and unprefixed `mask`). A mask clips `box-shadow`, so the light-mode shadow goes on a wrapper as `filter: drop-shadow(0 -6px 20px rgb(90 58 34 / .10))`; none in dark.
  - `overline` YOUR SHARE (12px, 700, uppercase, 0.1em) in `--accent-ink`; amount `.num` 800 44/48 `-0.02em` in `--success`, with `$` in a span at 0.6em `--text-muted`, top-aligned; one line "Items $x · Tax $y · Service $z" 13px `--text-muted` tabular.
- **Whole bill**: `--surface` card, 1px `--border`, radius 22, no shadow. Overline WHOLE BILL in `--text-muted`; rows 15px (label `--text-muted`, value `.num`); a dashed divider `height: 1.5px; background: repeating-linear-gradient(90deg, var(--border-strong) 0 6px, transparent 6px 10px)`; Total in Bricolage 700 20 with the amount `.num` in `--success`.
- Toast: espresso pill (`--text` background, `--background` text), 14px, bottom centre.

### 9.3 Landing page (Tailwind CDN)

- Inline config before the CDN script:

```js
tailwind.config = {
  darkMode: "media",
  theme: { extend: {
    colors: { /* each token: "rgb(var(--c-<token>) / <alpha-value>)", plus brand: "#E4572E", cream: "#FFF6EC" */ },
    fontFamily: { display: ['"Bricolage Grotesque"', "system-ui"], sans: ['"Plus Jakarta Sans"', "system-ui"] },
    borderRadius: { lg: "22px", xl: "28px" },
  } },
};
```

- Every `slate-*`, `blue-*`, `gray-*` utility becomes a token class. The animated blue gradient and the white CTA go.
- **Nav**: brand-mark tile + "Cash Splitter" in `font-display` 700.
- **Hero** on `bg-background`, two columns at md and up:
  - Left: h1 "Split the bill, skip the math." in Bricolage 800, `clamp(40px, 6vw, 60px)`, leading 1.02, tracking -0.03em, `text-text`. "skip the math." gets a saffron marker: `background: linear-gradient(transparent 60%, rgb(var(--c-accent) / .55) 60%)`.
  - Sub-copy 18px `text-text-muted`.
  - CTA "Get the Android app": `bg-primary text-primary-foreground rounded-full h-14 px-7 font-bold` (Jakarta 700), download icon, `pop` shadow, hover `bg-primary-pressed` + 2px lift. Keep the `gtag` onclick.
  - Right: CSS Your-share ticket mock tilted -4deg (`bg-accent-soft`, three ticked rows, scalloped top, "$24.60" in `.num` `text-success`), over a soft blurred saffron blob (`bg-accent/30 blur-3xl`).
- **How it works**: `bg-surface` band, `py-24`. Overline + Bricolage 700 40 heading, left-aligned. 4 cards (`bg-surface-raised border border-border rounded-lg p-6`, no shadow): 48 squircle tile in the app's tone order (primary, accent, success, solid) with inline SVG icon, numeral "01"–"04" Bricolage 700 `text-text-subtle`, title Jakarta 700 18, body `text-text-muted`.
- **Contribute**: espresso band, fixed in both themes: `#2B1D16` background, `#FBF5EC` text, `#C7B6A7` muted. Cream pill GitHub button (`#FBF5EC` bg, `#2B1D16` text).
- **Footer**: `bg-background border-t border-border text-text-muted`; icons hover `text-primary`.
- animate-on-scroll: opacity + 12px translate over 0.5s; none under reduced motion.

---

## 10. Contrast (WCAG 2.x, computed from the exact hex values above)

Text needs 4.5:1, UI boundaries and icons need 3:1. Every pair below passes.

### Light

| Foreground | Background | Ratio | Where |
|---|---|---|---|
| text | background / surface / surface-raised | 15.02 / 16.02 / 16.28 | Body text |
| text | surface-muted / primary-soft / accent-soft | 13.81 / 13.99 / 14.58 | Inputs, selected row, ticket |
| text-muted | background / surface-raised / surface-muted | 6.30 / 6.83 / 5.79 | Secondary text |
| text-muted | primary-soft / accent-soft | 5.87 / 6.12 | Selected row caption, ticket breakdown |
| text-subtle | background / surface-raised / surface-muted | 5.01 / 5.43 / 4.61 | Captions, placeholders |
| text-subtle | accent-soft / primary-soft | 4.86 / 4.67 | |
| primary-foreground | primary / primary-pressed | 5.47 / 6.97 | Filled CTA |
| primary | background / surface-raised | 5.05 / 5.47 | Ghost text, links |
| primary | primary-soft / surface-muted | 4.70 / 4.64 | Ghost pressed, stamp READY, value-chip pencil |
| accent-foreground | accent | 9.15 | |
| accent-ink | accent-soft / background | 5.31 / 5.47 | YOUR SHARE, accent tile icon |
| success (money) | background / surface-raised / surface | 6.04 / 6.55 / 6.44 | Totals, your part |
| success (money) | accent-soft / primary-soft / success-soft | 5.86 / 5.62 / 5.56 | Your share ticket, selected row |
| warning | warning-soft | 4.72 | Mismatch chip |
| danger | danger-soft / surface-raised | 5.93 / 7.21 | Error captions, tiles |
| danger-foreground | danger | 7.21 | Destructive button |
| border-strong | background / surface / surface-raised | 4.01 / 4.28 / 4.35 | Control outlines (3:1) |
| border-strong | surface-muted / primary-soft | 3.69 / 3.74 | Input on its fill, checkbox on selected row |
| primary | surface-raised | 5.47 | Focus ring (3:1) |
| brand | background | 3.40 | Brand-mark tile edge (3:1) |

### Dark

| Foreground | Background | Ratio | Where |
|---|---|---|---|
| text | background / surface / surface-raised | 16.20 / 14.95 / 13.57 | |
| text | surface-muted / primary-soft / accent-soft | 12.47 / 12.35 / 11.81 | |
| text-muted | background / surface-raised / surface-muted | 9.45 / 7.91 / 7.28 | |
| text-muted | primary-soft / accent-soft | 7.20 / 6.89 | |
| text-subtle | background / surface-raised / surface-muted | 6.86 / 5.74 / 5.28 | |
| text-subtle | accent-soft / primary-soft | 5.00 / 5.23 | |
| primary-foreground | primary / primary-pressed | 6.87 / 8.18 | White would fail on `#FF7A55`, hence dark ink |
| primary | background / surface-raised / primary-soft | 7.23 / 6.05 / 5.51 | |
| accent-foreground | accent | 10.00 | |
| accent-ink | accent-soft | 8.27 | |
| success (money) | background / surface-raised / accent-soft | 11.35 / 9.50 / 8.27 | |
| success | success-soft / primary-soft | 8.21 / 8.65 | |
| warning | warning-soft / surface-raised | 7.52 / 8.47 | |
| danger | danger-soft / surface-raised | 6.00 / 6.34 | |
| danger-foreground | danger | 7.30 | |
| border-strong | background / surface / surface-raised | 4.11 / 3.79 / 3.44 | Control outlines (3:1) |
| border-strong | surface-muted / primary-soft | 3.16 / 3.13 | |
| brand | background | 5.05 | |

### Fixed

| Pair | Ratio | Note |
|---|---|---|
| cream `#FFF6EC` on brand `#E4572E` | 3.45 | Icon glyph (graphic, 3:1). Brand is never text |
| white on `black/55` over a white scene (`#737373`) | 4.74 | Camera hint chip, worst case |
| white on `black/45` over a white scene (`#8C8C8C`) | 3.36 | Camera glass icons (3:1) |
| `#FBF5EC` / `#C7B6A7` on espresso `#2B1D16` | 15.02 / 8.28 | Landing contribute band |
| accent `#F7C25A` on espresso | 9.94 | |

### Rules

- `text-subtle` is the lowest tone for readable text.
- `border` is decorative only (about 1.3:1); never the only cue for a control.
- Volume of colour: persimmon for actions, saffron as tint, green for money. If a screen needs a fourth colour, it is probably wrong.
