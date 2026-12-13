"""Writes .github/profile/banner.svg, the GitHub profile banner: the home hero redrawn with embedded fonts.

Usage (needs fonttools and brotli: `pip install fonttools brotli`):
    python3 design/tools/profile-banner.py . .github/profile/banner.svg
Reads the strike paths from src/pages/index.astro, the portrait from public/portrait.svg and the fonts
from node_modules, so run `npm install` first. Rerun it when the hero copy or the portrait changes.
"""
import base64, io, re, sys
from fontTools import subset
from fontTools.ttLib import TTFont

ROOT = sys.argv[1]
OUT = sys.argv[2]
FS = f'{ROOT}/node_modules/@fontsource-variable'
INK, PAPER, LEMON, MUTED, LINE = '#2c4251', '#fbfaf5', '#f5d547', '#5e6e7a', '#e4e1d6'

LABEL = "Hello, I'm João"
STRUCK = ['Front-end engineer', 'Full-stack', 'Product engineer']
H1 = ['Just a maker with a', 'twist of ', 'lemon', '.']
FACT = 'I help product teams build things people like to use.'


def font(path, text):
    opts = subset.Options()
    opts.flavor = 'woff2'
    opts.layout_features = ['*']
    f = TTFont(path)
    s = subset.Subsetter(opts)
    s.populate(text=text)
    s.subset(f)
    buf = io.BytesIO()
    f.flavor = 'woff2'
    f.save(buf)
    return base64.b64encode(buf.getvalue()).decode()


serif = font(f'{FS}/fraunces/files/fraunces-latin-wght-normal.woff2', ''.join(H1) + FACT)
italic = font(f'{FS}/fraunces/files/fraunces-latin-wght-italic.woff2', 'lemon')
mono = font(f'{FS}/jetbrains-mono/files/jetbrains-mono-latin-wght-normal.woff2', LABEL + ''.join(STRUCK))

# Strike paths from src/pages/index.astro (Penpot "Pen strike / …"): width, height, path.
src = open(f'{ROOT}/src/pages/index.astro').read()
strikes = re.findall(r"w: (\d+),\s*h: ([\d.]+),\s*top: [\d.]+,\s*d: '([^']+)'", src)

portrait = open(f'{ROOT}/public/portrait.svg').read()
p_inner = portrait[portrait.index('>') + 1 : portrait.rindex('</svg>')].replace('id="m"', 'id="pm"').replace('url(#m)', 'url(#pm)')

W, H = 1280, 600
PX, PH = 820, 540  # portrait box: x and height (art 630.8 x 854.93)
PW = 630.8 * PH / 854.93
MONO = 26  # struck size; JetBrains Mono advance is 0.6 em
X = 80

rows = []
for i, (label, (w, h, d)) in enumerate(zip(STRUCK, strikes)):
    base = 239 + i * 44
    tw = len(label) * MONO * 0.6
    sw, sh = tw + 18, MONO * 0.45
    sy = base - MONO * 0.275 - sh / 2
    rows.append(
        f'<text class="mono struck in s{i}" x="{X}" y="{base}">{label}</text>'
        f'<g class="pen p{i}"><svg x="{X - 9}" y="{sy:.1f}" width="{sw:.1f}" height="{sh:.1f}" '
        f'viewBox="0 0 {w} {h}" preserveAspectRatio="none" overflow="visible"><path d="{d}"/></svg></g>'
    )

svg = f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" width="{W}" height="{H}" role="img" aria-labelledby="t">
<title id="t">Hello, I'm João. Front-end engineer, Full-stack, Product engineer: all crossed out. Just a maker with a twist of lemon. {FACT}</title>
<style>
@font-face {{ font-family: S; font-weight: 100 900; src: url(data:font/woff2;base64,{serif}) format('woff2'); }}
@font-face {{ font-family: S; font-style: italic; font-weight: 100 900; src: url(data:font/woff2;base64,{italic}) format('woff2'); }}
@font-face {{ font-family: M; font-weight: 100 900; src: url(data:font/woff2;base64,{mono}) format('woff2'); }}
.serif {{ font-family: S, Georgia, serif; font-weight: 400; }}
.mono {{ font-family: M, ui-monospace, monospace; font-weight: 500; }}
.label {{ font-size: 20px; fill: {MUTED}; letter-spacing: 0.015em; }}
.struck {{ font-size: {MONO}px; fill: {INK}; }}
.h1 {{ font-size: 64px; fill: {INK}; letter-spacing: -0.03em; }}
.fact {{ font-size: 24px; fill: {MUTED}; }}
.pen path {{ fill: {INK}; }}
.dot {{ fill: {LEMON}; }}
/* The pen at work: the face drawn right to left, the old titles struck, then the line. Plays once. */
.draw {{ transform-box: fill-box; transform-origin: 100% 0; animation: draw 2.4s cubic-bezier(.45,.05,.3,1) both; }}
.pen {{ clip-path: inset(0 100% 0 0); animation: strike .5s cubic-bezier(.6,0,.3,1) both; }}
.p0 {{ animation-delay: 1.1s; }} .p1 {{ animation-delay: 1.5s; }} .p2 {{ animation-delay: 1.9s; }}
.in {{ animation: in .7s ease-out both; }}
.label.in {{ animation-delay: .2s; }} .s0 {{ animation-delay: .4s; }} .s1 {{ animation-delay: .55s; }} .s2 {{ animation-delay: .7s; }}
.h1.in {{ animation-delay: 2.5s; }} .fact.in {{ animation-delay: 3s; }}
.dot {{ transform-box: fill-box; transform-origin: 50% 50%; animation: pop .4s cubic-bezier(.3,1.6,.5,1) 2.9s both; }}
@keyframes draw {{ from {{ transform: scaleX(0); }} }}
@keyframes strike {{ to {{ clip-path: inset(0 0 0 0); }} }}
@keyframes in {{ from {{ opacity: 0; transform: translateY(6px); }} }}
@keyframes pop {{ from {{ transform: scale(0); }} }}
@media (prefers-reduced-motion: reduce) {{ * {{ animation: none !important; }} .pen {{ clip-path: none; }} }}
</style>
<defs><clipPath id="reveal"><rect class="draw" x="{PX}" y="0" width="{PW:.1f}" height="{H}"/></clipPath></defs>
<rect x="1" y="1" width="{W - 2}" height="{H - 2}" rx="28" fill="{PAPER}" stroke="{LINE}" stroke-width="2"/>
<g clip-path="url(#reveal)"><svg x="{PX}" y="{(H - PH) / 2:.1f}" width="{PW:.1f}" height="{PH}" viewBox="154.0415 0 630.8 854.93" fill="{INK}">{p_inner}</svg></g>
<text class="mono label in" x="{X}" y="165">{LABEL.replace("'", "&apos;")}</text>
{''.join(rows)}
<g class="in h1"><text class="serif h1" x="{X - 3}" y="435">{H1[0]}</text>
<text class="serif h1" x="{X - 3}" y="503">{H1[1]}<tspan font-style="italic">{H1[2]}</tspan><tspan class="dot">{H1[3]}</tspan></text></g>
<text class="serif fact in" x="{X}" y="561">{FACT}</text>
</svg>
'''
open(OUT, 'w').write(svg)
print(len(svg) // 1024, 'KB')
