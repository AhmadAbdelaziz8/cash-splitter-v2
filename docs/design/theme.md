# Cash Splitter design: "Stickers"

One look for the app, the share page and the landing page. If the code and this file disagree, fix one of them in the same pull request.

## The idea

When people share a fridge, they put a sticker on what's theirs. Cash Splitter does the same to a bill.

- **"me" and "you" stickers** are the one playful thing. Everything around them stays quiet.
- **A bill isn't always dinner.** Pictures and examples use groceries and household things as often as food.
- **The logo** is a bill cut in two along a zigzag: the white half is one person's, the yellow half another's.

## Colours

The app keeps them in `app/src/theme/colors.ts`. The web pages keep the same values as CSS variables at the top of each `styles.css`. No hex values anywhere else.

| Name | Light | Dark | Use |
| --- | --- | --- | --- |
| background | `#B4DBFF` | `#0F2038` | The screen |
| surface | `#FFFFFF` | `#1B3150` | Cards, sheets, message bubbles |
| line | `#D5E4F3` | `#2E4769` | Thin dividers |
| outline | `#62738C` | `#8CA2BF` | Input borders |
| text | `#10233F` | `#F2F7FF` | Main text |
| textMuted | `#42536C` | `#B7C8DD` | Second line, hints |
| panel | `#10233F` | `#071222` | The strip at the bottom with the main action |
| button | `#10233F` | `#B4DBFF` | Main button on the background |
| accent | `#D11A66` | `#FF85B4` | Links and + / − on a card |
| danger | `#B3261E` | `#FF9C94` | Errors and "Remove" |

The stickers are the same in light and dark: **me** `#D11A66` with white text, **you** `#FFD23F` with `#10233F` text. Pink and yellow mean people, so don't use them as decoration.

## Type

One family, **Gabarito**: 900 for titles and totals, 700 for buttons and items, 500 for the rest. Sentence case everywhere. Amounts use tabular figures.

On Android each weight is its own font file, so the app picks a `FONTS` key and never sets `fontWeight`. `AppText` holds the whole scale.

## Rules

- One main button per screen, in the dark strip at the bottom.
- Items sit on one white card with room between rows, not one card per item.
- Corners: 28 for sheets, 18 for buttons.
- Touch targets are at least 44 px.
- Every icon button has a label for screen readers. "Mine" is never shown by colour alone.
- Motion only answers a tap or shows that work is going on, and stops when the phone asks for less motion.
- Errors say what to do next. They don't apologise.

## Keeping it small

The app has no styling, animation, gesture or SVG library. React Native's own `StyleSheet`, `Animated` and `Pressable` cover this design. Before adding a package with native code, look at the size report on the pull request.

## Pictures

`scripts/make_assets.py` draws the logo, app icon, splash, home picture and icons for all three. Change the script, not the files:

```bash
pip install cairosvg pillow
npm run assets
```
