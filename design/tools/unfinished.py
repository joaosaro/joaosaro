"""Hero: a pen portrait drawn right to left, left unfinished.

Usage: python3 unfinished.py portrait-ink.svg out.svg [penpot-dir]

- The pen has reached a ragged FRONTIER (x per height). Right of it the face is
  drawn; left of it, nothing. No fading: ink is there or it is not.
- Near the frontier some strokes are still missing (random, seeded).
- Strokes crossing the frontier are cut there (the left eye and brow end half way).
- Three cut strokes carry on as loose, sketchy pen lines to the options:
  mind (forehead strand) -> Projects, eye -> Experience, mouth -> Contact.
"""
import math, random, re, sys, os

src, out = sys.argv[1:3]
pdir = sys.argv[3] if len(sys.argv) > 3 else None
INK, LEMON = "#2C4251", "#ffdf54"
VB = (40, 34, 1019, 1110)
rnd = random.Random(5)

d = re.search(r' d="([^"]+)"', open(src).read()).group(1)
subs = ["M" + s for s in d.split("M") if s.strip()]
def pts_of(s):
    n = list(map(float, re.findall(r"-?\d+(?:\.\d+)?", s)))
    return list(zip(n[0::2], n[1::2]))

# where the pen has got to: (y, x) control points, then a little hand jitter
CTRL = [(34, 470), (150, 430), (250, 470), (330, 520), (420, 600),   # top: more hair drawn on the left (500, 535), (560, 515),
        (640, 520), (700, 565), (800, 600), (870, 598), (1000, 565), (1144, 600)]
def frontier(y):
    for (y0, x0), (y1, x1) in zip(CTRL, CTRL[1:]):
        if y0 <= y <= y1:
            t = (y-y0)/(y1-y0); t = t*t*(3-2*t)
            return x0 + (x1-x0)*t + 9*math.sin(y/13) + 5*math.sin(y/5)
    return CTRL[-1][1]

ALWAYS = {0, 2, 13, 14, 37}                  # strokes the story needs (cut at the frontier)
FREE = {3, 16, 20, 22, 27}  # drawn whole, not cut: hair strand, left brow, top lid, eye + iris, lower lid
NEVER = {23}               # small inner eye detail: keep the left eye simple
kept = []
for i, s in enumerate(subs):
    P = pts_of(s)
    xs, ys = [p[0] for p in P], [p[1] for p in P]
    cy = (min(ys)+max(ys))/2; F = frontier(cy)
    if i in FREE or i in NEVER: continue
    if i in ALWAYS: kept.append(i); continue
    if max(xs) < F: continue                                  # not reached yet
    if min(xs) >= F:
        p = min(1, 0.4 + (min(xs) - F)/150)                   # some still missing near the edge
    else:
        p = 0.5                                                # crosses: half the time, cut
    if rnd.random() < p: kept.append(i)

def cut_point(i):
    P = pts_of(subs[i])
    near = [p for p in P if abs(p[0] - frontier(p[1])) < 9]
    if not near:
        near = [min((p for p in P if p[0] >= frontier(p[1])), key=lambda p: p[0])]
    return (sum(p[0] for p in near)/len(near), sum(p[1] for p in near)/len(near))

def tip(i, where=lambda p: True):
    P = [p for p in pts_of(subs[i]) if where(p)]
    t = min(P, key=lambda p: p[0])                       # left-most tip of the stroke
    near = [p for p in pts_of(subs[i]) if 0 < math.dist(p, t) < 30]
    cx, cy = sum(p[0] for p in near)/len(near), sum(p[1] for p in near)/len(near)
    l = math.dist(t, (cx, cy)) or 1
    return t, ((t[0]-cx)/l, (t[1]-cy)/l)                 # point + outward direction

LINES = [("Projects", *tip(3), (68, 349)),               # mind: the forehead hair strand
         ("Experience", *tip(20), (68, 553)),            # eyes: the top eyelid
         ("Contact", (561, 861), (-1.0, 0.04), (68, 758))]   # mouth: the lip line's left corner
START_W = {"Contact": 4.2}   # the lip line ends thick, so its line starts at that weight

# ---- pen lines (smooth, pressure easing off) ----
def bez(p0, p1, p2, p3, t):
    u = 1 - t
    return tuple(u**3*p0[j]+3*u*u*t*p1[j]+3*u*t*t*p2[j]+t**3*p3[j] for j in (0, 1))

def pen(a, b, seed, direction, w_start=1.6, n=40):
    (x0, y0), (x1, y1) = a, b
    w = 22 * (1 if seed % 2 else -1)
    m = ((x0+x1)/2, (y0+y1)/2)
    dx, dy = direction
    segs = [((x0, y0), (x0+dx*90, y0+dy*90), (m[0]+60, m[1]-w), m),
            (m, (m[0]-60, m[1]+w), (x1+70, y1-w*.5), (x1, y1))]
    c = [bez(*sg, i/n) for sg in segs for i in range(n)] + [b]
    L, R = [], []
    for i, (x, y) in enumerate(c):
        t = i/(len(c)-1)
        j1, j2 = max(i-1, 0), min(i+1, len(c)-1)
        dx, dy = c[j2][0]-c[j1][0], c[j2][1]-c[j1][1]
        l = math.hypot(dx, dy) or 1; nx, ny = -dy/l, dx/l
        wd = w_start + (4.0-w_start)*min(1, t*6) - 2.6*max(0, t-.2)**0.9   # grows out of the stroke, then eases off
        wd *= 1 + 0.18*math.sin(t*41+seed) + 0.1*math.sin(t*97+seed)
        L.append((x+nx*wd/2, y+ny*wd/2)); R.append((x-nx*wd/2, y-ny*wd/2))
    return "M" + " ".join(f"{x:.1f} {y:.1f}" for x, y in L+R[::-1]) + "Z"

line_paths = [pen(a, b, k+1, dirn, START_W.get(n, 1.6)) for k, (n, a, dirn, b) in enumerate(LINES)]

# region the pen has reached (right of the frontier)
erng = random.Random(23)
edge = []
for k, y in enumerate(range(VB[1]-6, VB[1]+VB[3]+7, 2)):
    tooth = erng.uniform(0, 14) if k % 2 else erng.uniform(-3, 4)      # scratchy fibres
    if erng.random() < .12: tooth += erng.uniform(8, 18)               # a few deeper gaps
    edge.append((frontier(y) + tooth, y))
right = VB[0]+VB[2]
reach = "M" + " ".join(f"{x:.1f} {y}" for x, y in edge) + f" {right} {edge[-1][1]} {right} {edge[0][1]}Z"
# the lip line is drawn to its left corner even though the moustache above it is not
LIP_BAND = "M563 856 L563 867 L600 872 L650 874 L650 857 L600 857Z"   # same winding as the reach area
reach += LIP_BAND

vb = " ".join(map(str, VB))
face_d = "".join(subs[i] for i in kept)
free_d = "".join(subs[i] for i in sorted(FREE))
dots = "".join(f'<circle cx="{b[0]}" cy="{b[1]}" r="6" fill="{LEMON}" stroke="{INK}" stroke-width="1.8"/>' for *_, b in LINES)
lines_svg = "".join(f'<path d="{p}" fill="{INK}"/>' for p in line_paths)
open(out, "w").write(f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="{vb}" role="img" aria-label="João Saro, a pen portrait left unfinished">
  <defs><clipPath id="reach"><path d="{reach}"/></clipPath></defs>
  <path d="{face_d}" fill="{INK}" fill-rule="evenodd" clip-path="url(#reach)"/>
  <path d="{free_d}" fill="{INK}" fill-rule="evenodd"/>
  {lines_svg}{dots}
</svg>
''')
if pdir:
    os.makedirs(pdir, exist_ok=True)
    frame = f'<rect x="{VB[0]}" y="{VB[1]}" width="{VB[2]}" height="{VB[3]}" fill="none"/>'
    open(f"{pdir}/lines.svg", "w").write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{vb}">{frame}{lines_svg}</svg>')
    open(f"{pdir}/reach.txt", "w").write(reach)
print("kept", kept)
print("free", sorted(FREE))
print("tips", [(n, tuple(round(v) for v in a), tuple(round(v, 2) for v in dd)) for n, a, dd, _ in LINES])
