#!/usr/bin/env python3
"""Make the hero's art files from a Penpot export.

Usage:
    python3 design/tools/hero-art.py <export.svg>

<export.svg> is the SVG export of the group "Hero art (portrait + lines)" on the Penpot board
"Home — Desktop" (file "New File 3", page Home). With the Penpot MCP: export_shape with
format "svg" and shapeId 41a264d2-bf77-805a-8009-1649537ea091.

Writes:
    public/portrait.svg              the unfinished portrait: the full drawing masked by
                                     "Where the pen has reached", plus the whole strokes
                                     (brow, eye, hair strand). viewBox = the portrait's box.
    src/assets/option-strokes.json   the three option lines on desktop (filled ink shapes in
                                     the art box, 784.84 x 854.93 units).

Prints the numbers src/pages/index.astro hard-codes, so you can check them after a change:
    dotY      each option's dot height in art units (desktop), and the dot's x (cx 21.57)
    faceX/Y   where the portrait and short-landscape lines leave the face's right-hand
              outline, as a share of the portrait's width / height
    tips      where each desktop line meets its stroke, as a share of the portrait
If any of these move, update the `options` data in index.astro.
"""

import json
import re
import sys
from pathlib import Path

# Penpot shape ids inside the export (stable in the file).
IDS = {
    'mask': '41a264d2-bf77-805a-8009-1647a277f030',  # the full drawing
    'face': '41a264d2-bf77-805a-8009-1647a277f031',  # "Where the pen has reached"
    'whole': '41a264d2-bf77-805a-8009-1647a278201f',  # whole strokes: brow, eye, hair strand
    'projects': '41a264d2-bf77-805a-8009-1647a2782023',
    'experience': '41a264d2-bf77-805a-8009-1647a2782024',
    'contact': '41a264d2-bf77-805a-8009-1647a2782025',
}
DOTS = {  # "Option dot" ellipses
    'projects': '41a264d2-bf77-805a-8009-1647a2782026',
    'experience': '41a264d2-bf77-805a-8009-1647a2782027',
    'contact': '41a264d2-bf77-805a-8009-1647a2782028',
}
PORTRAIT_X, PORTRAIT_W, ART_H = 154.0415, 630.8, 854.93  # the portrait's box inside the art box
ROOT = Path(__file__).resolve().parents[2]


def path_d(svg: str, shape_id: str) -> str:
    m = re.search(rf'id="fills-{shape_id}"><path d="([^"]+)"', svg)
    if not m:
        sys.exit(f'shape {shape_id} not found: is this the export of "Hero art (portrait + lines)"?')
    return m.group(1)


def rounded(d: str, places: int) -> str:
    return re.sub(r'-?\d+\.\d+', lambda m: f'{float(m.group()):.{places}f}'.rstrip('0').rstrip('.'), d)


def points(d: str):
    nums = [float(n) for n in re.findall(r'-?\d+\.?\d*', d)]
    return list(zip(nums[0::2], nums[1::2]))


def main() -> None:
    if len(sys.argv) != 2:
        sys.exit(__doc__)
    svg = Path(sys.argv[1]).read_text()
    d = {k: path_d(svg, v) for k, v in IDS.items()}

    portrait = f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="{PORTRAIT_X} 0 {PORTRAIT_W} {ART_H}" fill="#2c4251">
<defs><mask id="m" maskUnits="userSpaceOnUse" x="{PORTRAIT_X}" y="0" width="{PORTRAIT_W}" height="{ART_H}"><path fill="#fff" fill-rule="evenodd" d="{rounded(d['mask'], 1)}"/></mask></defs>
<path mask="url(#m)" d="{rounded(d['face'], 1)}"/>
<path fill-rule="evenodd" d="{rounded(d['whole'], 1)}"/>
</svg>
'''
    (ROOT / 'public/portrait.svg').write_text(portrait)
    strokes = {k: rounded(d[k], 2) for k in ('projects', 'experience', 'contact')}
    (ROOT / 'src/assets/option-strokes.json').write_text(json.dumps(strokes, indent=2) + '\n')
    print('wrote public/portrait.svg and src/assets/option-strokes.json\n')

    print('dotY (art units) and dot x:')
    for k, shape_id in DOTS.items():
        m = re.search(rf'id="fills-{shape_id}"><ellipse cx="([\d.]+)" cy="([\d.]+)"', svg)
        if m:
            print(f'  {k:<11} dotY {float(m.group(2)):.2f}   cx {float(m.group(1)):.2f}')

    print('\ntips (where each desktop line meets its stroke, share of the portrait):')
    for k in ('projects', 'experience', 'contact'):
        pts = points(d[k])
        x = max(p[0] for p in pts)
        y = sum(p[1] for p in pts if p[0] > x - 3) / len([p for p in pts if p[0] > x - 3])
        print(f'  {k:<11} x {(x - PORTRAIT_X) / PORTRAIT_W:.4f}   y {y / ART_H:.4f}')

    print('\nfaceX / faceY (right-hand outline at the anchor heights, share of the portrait):')
    drawing = points(d['mask'])
    for k, share in (('projects', 0.2), ('experience', 0.528), ('contact', 0.745)):
        band = [p for p in drawing if abs(p[1] - share * ART_H) < 6]
        x = max(p[0] for p in band)
        print(f'  {k:<11} faceX {(x - PORTRAIT_X) / PORTRAIT_W:.3f}   faceY {share}')


if __name__ == '__main__':
    main()
