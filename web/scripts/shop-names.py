"""Draws the shop name in each language for the homepage panel, and writes lib/shopNames.ts.

Run it only to add, remove or respell a name. The website needs no extra fonts: each name is saved as a shape.
Every font is free to use commercially (SIL Open Font License).

    pip install fonttools brotli uharfbuzz skia-pathops
    npm install --prefix FONTS @fontsource/cormorant-garamond @fontsource/noto-naskh-arabic \\
      @fontsource/noto-nastaliq-urdu @fontsource/noto-serif-{gurmukhi,tamil,bengali,gujarati,telugu,malayalam,sinhala,sc}
    python scripts/shop-names.py FONTS
"""
import io
import json
import sys
from itertools import groupby
from pathlib import Path

import pathops
import uharfbuzz as hb
from fontTools.pens.boundsPen import BoundsPen
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.ttLib import TTFont

# Code, language, name, font package, parts of the font. Shown in this order: English, then the languages of India,
# then other languages, each group by how many people in Australia use the language at home (2021 Census).
NAMES = [
    ("en", "English", "Ākṛti", "cormorant-garamond", "latin latin-ext"),
    ("pa", "Punjabi", "ਆਕ੍ਰਿਤੀ", "noto-serif-gurmukhi", "gurmukhi"),
    ("hi", "Hindi and Nepali", "आकृति", None, None),  # Drawn in Amita, in HangingEarring.tsx.
    ("ur", "Urdu", "آکرتی", "noto-nastaliq-urdu", "arabic"),
    ("ta", "Tamil", "ஆகிருதி", "noto-serif-tamil", "tamil"),
    ("gu", "Gujarati", "આકૃતિ", "noto-serif-gujarati", "gujarati"),
    ("ml", "Malayalam", "ആകൃതി", "noto-serif-malayalam", "malayalam"),
    ("bn", "Bengali", "আকৃতি", "noto-serif-bengali", "bengali"),
    ("te", "Telugu", "ఆకృతి", "noto-serif-telugu", "telugu"),
    ("zh", "Chinese (Mandarin)", "阿克里蒂", "noto-serif-sc", "chinese-simplified"),
    ("ar", "Arabic", "أكريتي", "noto-naskh-arabic", "arabic"),
    ("si", "Sinhala", "ආකෘති", "noto-serif-sinhala", "sinhala"),
]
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
    # Start at the left, so the earring hides less of a short name, and centre it from top to bottom.
    # The box is 0 to 1 both ways, so widths are divided by the panel's shape.
    place = (scale / PANEL, 0, 0, -scale, (1 - MAX_WIDTH) / 2 - left * scale / PANEL, 0.5 + (bottom + top) / 2 * scale)
    pen = SVGPathPen(None, ntos=lambda n: f"{n:.4f}".rstrip("0").rstrip("."))
    shape.draw(TransformPen(pen, place))
    return pen.getCommands()


fonts = Path(sys.argv[1]) / "node_modules/@fontsource"
lines = [
    "// Made by scripts/shop-names.py. Change the names there, not here.",
    "/** The shop name in each language, as a shape in a box from 0 to 1. Hindi has no shape here: it uses the one in HangingEarring.tsx. */",
    "export const shopNames: { lang: string; language: string; name: string; path?: string }[] = [",
]
for lang, language, name, package, parts in NAMES:
    entry = {"lang": lang, "language": language, "name": name}
    if package:
        entry["path"] = draw(name, [fonts / package / "files" / f"{package}-{part}-700-normal.woff2" for part in parts.split()])
    lines.append("  { " + ", ".join(f"{k}: {json.dumps(v, ensure_ascii=False)}" for k, v in entry.items()) + " },")
(Path(__file__).parent.parent / "lib/shopNames.ts").write_text("\n".join([*lines, "];", ""]), encoding="utf-8")
