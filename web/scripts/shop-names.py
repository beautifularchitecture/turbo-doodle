"""Draws the shop name in each language for the homepage panel, and writes lib/shopNames.ts.

Run it after changing `names` in lib/site.ts. The website needs no extra fonts: each name is saved as a shape.
Every font is free to use commercially (SIL Open Font License).

    pip install fonttools brotli uharfbuzz skia-pathops
    npm install --prefix FONTS @fontsource/cormorant-garamond @fontsource/amita @fontsource/noto-naskh-arabic \\
      @fontsource/noto-serif-{gurmukhi,tamil,bengali,gujarati,telugu,malayalam,sinhala}
    python scripts/shop-names.py FONTS
"""
import io
import json
import subprocess
import sys
from itertools import groupby
from pathlib import Path

import pathops
import uharfbuzz as hb
from fontTools.pens.boundsPen import BoundsPen
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.ttLib import TTFont

# The names and their order are in lib/site.ts. Here: the font package for each language, and the parts of it to use.
FONTS = {
    "en": ("cormorant-garamond", "latin latin-ext"),
    "hi": ("amita", "devanagari"),
    "pa": ("noto-serif-gurmukhi", "gurmukhi"),
    "ta": ("noto-serif-tamil", "tamil"),
    "ml": ("noto-serif-malayalam", "malayalam"),
    "gu": ("noto-serif-gujarati", "gujarati"),
    "te": ("noto-serif-telugu", "telugu"),
    "bn": ("noto-serif-bengali", "bengali"),
    "si": ("noto-serif-sinhala", "sinhala"),
    "ar": ("noto-naskh-arabic", "arabic"),
}
PLACED_BY_HAND = "आकृति"  # This one is in HangingEarring.tsx, so it is not drawn here.
WEB = Path(__file__).parent.parent
READ = "import('./lib/site.ts').then(({ defaults }) => console.log(JSON.stringify(defaults.names)))"
NAMES = json.loads(subprocess.run(["node", "--no-warnings", "--experimental-strip-types", "-e", READ], cwd=WEB, check=True, capture_output=True, encoding="utf-8").stdout)
PANEL = 1.78  # Width over height, as .mirror in globals.css.
MAX_WIDTH, MAX_HEIGHT = 0.88, 0.62  # The most of the panel a name can fill.


def draw(text: str, files: list[Path]) -> str:
    shape, x = pathops.Path(), 0
    # A font can come in parts, so each letter is drawn from the first part that has it.
    fonts = [TTFont(file) for file in files]
    for font, letters in groupby(text, key=lambda c: next((f for f in fonts if ord(c) in f.getBestCmap()), fonts[0])):
        font.flavor = None
        data = io.BytesIO()
        font.save(data)
        buffer = hb.Buffer()
        buffer.add_str("".join(letters))
        buffer.guess_segment_properties()
        hb.shape(hb.Font(hb.Face(data.getvalue())), buffer)
        glyphs, order = font.getGlyphSet(), font.getGlyphOrder()
        for info, pos in zip(buffer.glyph_infos, buffer.glyph_positions):
            if info.codepoint == 0:
                raise SystemExit(f"{files[0].name} cannot write {text}")
            glyphs[order[info.codepoint]].draw(TransformPen(shape.getPen(glyphSet=glyphs), (1, 0, 0, 1, x + pos.x_offset, pos.y_offset)))
            x += pos.x_advance
    shape.simplify(fix_winding=True)  # Join overlapping strokes, so the bright edge follows the outside only.
    bounds = BoundsPen(None)
    shape.draw(bounds)
    left, bottom, right, top = bounds.bounds
    scale = min(MAX_WIDTH * PANEL / (right - left), MAX_HEIGHT / (top - bottom))
    # Centre it both ways.
    # The box is 0 to 1 both ways, so widths are divided by the panel's shape.
    place = (scale / PANEL, 0, 0, -scale, 0.5 - (left + right) / 2 * scale / PANEL, 0.5 + (bottom + top) / 2 * scale)
    pen = SVGPathPen(None, ntos=lambda n: f"{n:.4f}".rstrip("0").rstrip("."))
    shape.draw(TransformPen(pen, place))
    return pen.getCommands()


fonts = Path(sys.argv[1]) / "node_modules/@fontsource"
lines = [
    "// Made by scripts/shop-names.py. Change the names in site.ts, not here.",
    "/** The shop name in each language, as a shape in a box from 0 to 1. Hindi has no shape here: it uses the one in HangingEarring.tsx. */",
    "export const shopNames: { lang: string; language: string; name: string; path?: string }[] = [",
]
for entry in NAMES:
    if entry["name"] != PLACED_BY_HAND:
        package, parts = FONTS[entry["lang"]]
        entry["path"] = draw(entry["name"], [fonts / package / "files" / f"{package}-{part}-700-normal.woff2" for part in parts.split()])
    lines.append("  { " + ", ".join(f"{k}: {json.dumps(v, ensure_ascii=False)}" for k, v in entry.items()) + " },")
(WEB / "lib/shopNames.ts").write_text("\n".join([*lines, "];", ""]), encoding="utf-8")
