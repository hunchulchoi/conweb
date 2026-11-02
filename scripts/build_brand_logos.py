#!/usr/bin/env python3
"""Build the exported CONWEB logo SVGs from the licensed local Pretendard font."""

from pathlib import Path

from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.varLib.instancer import instantiateVariableFont
from fontTools.ttLib import TTFont


ROOT = Path(__file__).resolve().parents[1]
FONT_PATH = Path("/tmp/PretendardVariable.woff2")
WORD = "CONWEB"
FONT_SIZE = 25
LETTER_SPACING = 2.3
TEXT_X = 63
BASELINE = 39
DOT_GAP = 6
DOT_RADIUS = 2.6

MARK = '''  <g fill="none" stroke="{mark}" stroke-linecap="square" stroke-linejoin="miter">
    <path d="M8 49V24C8 15.2 15.2 8 24 8h23" stroke-width="2.8"/>
    <path d="M15 49V25c0-4.9 4.1-9 9-9h23" stroke-width="1.5" opacity=".{inner_opacity}"/>
    <path d="M8 49h39" stroke-width="2.8"/>
    <path d="M36 8h11v11" stroke="{gold}" stroke-width="2.8"/>
    <path d="M28 49V31l13 18" stroke-width="1.7" opacity=".{accent_opacity}"/>
  </g>'''


def outlined_word(font: TTFont, fill: str) -> tuple[str, float]:
    upm = font["head"].unitsPerEm
    scale = FONT_SIZE / upm
    glyph_set = font.getGlyphSet()
    cmap = font.getBestCmap()
    advance = 0.0
    paths = []
    for character in WORD:
        glyph_name = cmap[ord(character)]
        pen = SVGPathPen(glyph_set)
        transform = (scale, 0, 0, -scale, TEXT_X + advance, BASELINE)
        glyph_set[glyph_name].draw(TransformPen(pen, transform))
        paths.append(f'  <path fill="{fill}" d="{pen.getCommands()}"/>')
        advance += font["hmtx"].metrics[glyph_name][0] * scale + LETTER_SPACING
    advance -= LETTER_SPACING
    return "\n".join(paths), TEXT_X + advance


def main() -> None:
    font = TTFont(FONT_PATH)
    font = instantiateVariableFont(font, {"wght": 800}, inplace=False)

    palettes = {
        "light": {"mark": "#14242d", "word": "#14242d", "gold": "#b4975f", "dot": "#b4975f", "inner_opacity": "62", "accent_opacity": "78"},
        "dark": {"mark": "#f6f3ec", "word": "#f6f3ec", "gold": "#c8a968", "dot": "#c8a968", "inner_opacity": "68", "accent_opacity": "82"},
    }
    for name, colors in palettes.items():
        word_paths, word_end = outlined_word(font, colors["word"])
        dot_x = word_end + DOT_GAP + DOT_RADIUS
        view_width = round(dot_x + DOT_RADIUS + 2)
        svg = f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {view_width} 56" role="img" aria-label="CONWEB" title="CONWEB">
{MARK.format(**colors)}
{word_paths}
  <circle cx="{dot_x:.2f}" cy="35" r="{DOT_RADIUS}" fill="{colors['dot']}"/>
</svg>
'''
        (ROOT / "public" / "brand" / f"logo-full-{name}.svg").write_text(svg, encoding="utf-8")


if __name__ == "__main__":
    main()
