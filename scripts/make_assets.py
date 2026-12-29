#!/usr/bin/env python3
"""Draw every logo, icon and picture from code, so they all stay in step.

Needs: pip install cairosvg pillow
Run from the repo root: python3 scripts/make_assets.py
"""
import io
import re
from pathlib import Path

import cairosvg
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
IMAGES = ROOT / "app/assets/images"
INK, ME, YOU, SKY, WHITE = "#10233F", "#D11A66", "#FFD23F", "#B4DBFF", "#FFFFFF"

# ---------------------------------------------------------------- the logo
# One bill cut in two by a regular zigzag. Tiny sizes get fewer teeth and no lines.
LEFT, RIGHT, TOP, BOTTOM, MIDDLE = 27, 93, 15, 104, 60


def zigzag(y, depth, teeth):
    steps = teeth * 2
    return [
        (round(LEFT + (RIGHT - LEFT) * i / steps, 1), y if i % 2 == 0 else y - depth)
        for i in range(steps + 1)
    ]


def path(points):
    return " ".join(f"{x} {y}" for x, y in points)


def mark(top_color, bottom_color, line_color, small=False, scale=0.92):
    teeth, depth, gap = (2, 18, 6) if small else (3, 14, 5.2)
    cut = zigzag(MIDDLE + depth / 2, depth, teeth)
    foot = zigzag(BOTTOM, depth / 2, teeth)
    width = RIGHT - LEFT - 22
    top = f"M{LEFT} {TOP + 11}a11 11 0 0 1 11-11h{width}a11 11 0 0 1 11 11V{cut[-1][1]}L{path(cut[::-1][1:])}z"
    bottom = f"M{path(cut[:1])}L{path(cut[1:])}V{foot[-1][1]}L{path(foot[::-1][1:])}z"
    line = f'fill="none" stroke="{line_color}" stroke-width="7" stroke-linecap="round"'
    top_line = "" if small else f'<path d="M41 32h38" {line}/>'
    bottom_line = "" if small else f'<path d="M62 84h17" {line}/>'
    edge = 'stroke-width="2.5" stroke-linejoin="round"'
    offset = round(60 - 60 * scale, 2)
    return (
        f'<g transform="translate({offset} {offset}) scale({scale}) rotate(-8 60 60)">'
        f'<g transform="translate(0 {-gap})"><path d="{top}" fill="{top_color}" stroke="{top_color}" {edge}/>{top_line}</g>'
        f'<g transform="translate(0 {gap})"><path d="{bottom}" fill="{bottom_color}" stroke="{bottom_color}" {edge}/>{bottom_line}</g></g>'
    )


def svg(body, box="0 0 120 120"):
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{box}">{body}</svg>'


def app_icon(small=False, radius=28):
    square = f'<rect width="120" height="120" rx="{radius}" fill="{ME}"/>'
    return svg(square + mark(WHITE, YOU, ME, small))


def png(source, target, width, colors=None):
    data = cairosvg.svg2png(bytestring=source.encode(), output_width=round(width))
    image = Image.open(io.BytesIO(data)).convert("RGBA")
    if colors:
        image = image.quantize(colors, method=Image.Quantize.FASTOCTREE)
    target.parent.mkdir(parents=True, exist_ok=True)
    image.save(target, optimize=True)


# --------------------------------------------------------- the home picture
def sticker(x, y, r, text, color, turn, ink):
    # Drawn as shapes, not text, so it needs no font installed.
    return (
        f'<g transform="translate({x} {y}) rotate({turn}) scale({r / 40})"><circle r="40" fill="{color}"/>'
        f'<g fill="none" stroke="{ink}" stroke-width="6.6" stroke-linecap="round" stroke-linejoin="round">{WORDS[text]}</g></g>'
    )


WORDS = {
    "me": '<path d="M-24 11V-7M-24 -1c1-5 11-8 12 0V11M-12 -1c1-5 11-8 12 0V11M8 2H25c0-13-17-13-17 0 0 12 13 11 16 6"/>',
    "you": '<path d="M-27 -8l7 17M-13 -8l-9 22c-1 3-4 4-7 3"/><circle cx="0" cy="1" r="8.500"/><path d="M16 -8V4c0 8 11 8 12 0V-8M28 -8V10"/>'.replace("8.500", "8.5"),
}
HOME = f"""
<path d="M34 96l22-46h72l22 46z" fill="#DDEBFF"/><path d="M56 34h72v16H56z" fill="{WHITE}"/>
<path d="M34 96h116v196H34z" fill="{WHITE}"/><path d="M34 226h116v66H34z" fill="#2F6FE0"/>
<path d="M56 250h72M56 268h44" stroke="{WHITE}" stroke-width="8" stroke-linecap="round"/>
<rect x="188" y="58" width="44" height="30" rx="5" fill="#4A2B7A"/>
<path d="M172 118q0-30 30-30h16q30 0 30 30v162q0 12-12 12h-52q-12 0-12-12z" fill="#FF8A3D"/>
<path d="M172 212h76v46h-76z" fill="{WHITE}"/><path d="M184 228h52M184 242h32" stroke="#FF8A3D" stroke-width="6" stroke-linecap="round"/>
<path d="M266 168h110v124H266z" fill="{WHITE}"/><ellipse cx="321" cy="168" rx="55" ry="22" fill="#E9EFF7"/>
<ellipse cx="321" cy="168" rx="19" ry="8" fill="#B99B7D"/>
<path d="M266 262h110" stroke="#D3DDE9" stroke-width="3" stroke-dasharray="7 6"/>
{sticker(92, 160, 40, "me", ME, -9, WHITE)}{sticker(210, 160, 31, "you", YOU, 8, INK)}
{sticker(300, 226, 27, "me", ME, -10, WHITE)}{sticker(341, 240, 27, "you", YOU, 9, INK)}
"""


def suffix(scale):
    return "" if scale == 1 else f"@{scale}x"


def main():
    png(app_icon(radius=0), IMAGES / "app-icon.png", 1024)
    png(svg(mark(WHITE, YOU, ME, scale=0.62)), IMAGES / "adaptive-icon.png", 1024)
    png(app_icon(), IMAGES / "splash-icon.png", 512)
    for scale in (1, 2, 3):
        png(app_icon(small=True), IMAGES / f"logo{suffix(scale)}.png", 40 * scale, colors=64)
        png(svg(HOME, "0 30 390 262"), IMAGES / f"home{suffix(scale)}.png", 390 * scale, colors=64)

    # Interface icons: white strokes, coloured in the app with tintColor.
    glyphs = (ROOT / "scripts/icons.txt").read_text()
    for name, shape in re.findall(r"^(\w+): (.+)$", glyphs, re.M):
        stroke = f'<path d="{shape}" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>'
        for scale in (1, 2, 3, 4):
            png(svg(stroke, "0 0 24 24"), ROOT / f"app/assets/icons/{name}{suffix(scale)}.png", 24 * scale, colors=16)

    for folder in ("static-web", "landing-page"):
        (ROOT / folder / "favicon.svg").write_text(app_icon(small=True) + "\n")
        (ROOT / folder / "logo.svg").write_text(app_icon() + "\n")


if __name__ == "__main__":
    main()
