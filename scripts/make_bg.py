"""Architectural drawing-sheet background for the site (SVG), after the studio's poster: paper, grid,
dimension lines, compass arcs with radius notes, crosshair centres, leader lines, level markers and a
floor-plan fragment — all hairline and faint.

  python3 scripts/make_bg.py 1920 1080 day   public/images/bg-day.svg
  python3 scripts/make_bg.py 1920 1080 night public/images/bg-night.svg
"""
import math, random, sys

W, H = int(sys.argv[1]), int(sys.argv[2])
MODE = sys.argv[3]
out = sys.argv[4]
random.seed(7)
NIGHT = MODE == 'night'
INK = '#ece6da' if NIGHT else '#2a2826'
PAPER = ('#151922', '#0b0d12') if NIGHT else ('#f1eee8', '#e3ded5')
K_OP = 0.62 if NIGHT else 1.0  # light lines read stronger on dark paper'
s = []
add = s.append

def line(x1, y1, x2, y2, o=0.28, w=1):
    o *= K_OP
    add(f'<line x1="{x1:.1f}" y1="{y1:.1f}" x2="{x2:.1f}" y2="{y2:.1f}" stroke="{INK}" stroke-opacity="{o}" stroke-width="{w}"/>')

def text(x, y, t, o=0.5, size=13, rot=0, anchor='middle'):
    o *= K_OP
    tr = f' transform="rotate({rot} {x:.1f} {y:.1f})"' if rot else ''
    add(f'<text x="{x:.1f}" y="{y:.1f}" font-family="Helvetica Neue, Arial, sans-serif" font-size="{size}" letter-spacing="0.5" fill="{INK}" fill-opacity="{o}" text-anchor="{anchor}"{tr}>{t}</text>')

def tick(x, y, o=0.4):
    line(x - 5, y + 5, x + 5, y - 5, o, 1.2)

def hdim(x1, x2, y, label, ext=18, o=0.3):
    line(x1, y, x2, y, o)
    for x in (x1, x2):
        line(x, y - ext, x, y + 6, o * 0.8)
        tick(x, y, o + 0.1)
    text((x1 + x2) / 2, y - 8, label, o + 0.2)

def vdim(x, y1, y2, label, ext=18, o=0.3):
    line(x, y1, x, y2, o)
    for y in (y1, y2):
        line(x - 6, y, x + ext, y, o * 0.8)
        tick(x, y, o + 0.1)
    text(x - 9, (y1 + y2) / 2, label, o + 0.2, rot=-90)

def cross(x, y, r=13, o=0.35):
    o *= K_OP
    add(f'<circle cx="{x}" cy="{y}" r="{r}" fill="none" stroke="{INK}" stroke-opacity="{o}" stroke-width="1"/>')
    add(f'<circle cx="{x}" cy="{y}" r="{r*0.35:.1f}" fill="none" stroke="{INK}" stroke-opacity="{o}" stroke-width="1"/>')
    line(x - r * 1.7, y, x + r * 1.7, y, o * 0.9 / K_OP)
    line(x, y - r * 1.7, x, y + r * 1.7, o * 0.9 / K_OP)

def arc(cx, cy, r, a1, a2, o=0.22, w=1, dash=None):
    o *= K_OP
    p1 = (cx + r * math.cos(math.radians(a1)), cy + r * math.sin(math.radians(a1)))
    p2 = (cx + r * math.cos(math.radians(a2)), cy + r * math.sin(math.radians(a2)))
    large = 1 if (a2 - a1) % 360 > 180 else 0
    d = f' stroke-dasharray="{dash}"' if dash else ''
    add(f'<path d="M{p1[0]:.1f} {p1[1]:.1f} A{r} {r} 0 {large} 1 {p2[0]:.1f} {p2[1]:.1f}" fill="none" stroke="{INK}" stroke-opacity="{o}" stroke-width="{w}"{d}/>')

def level(x, y, label, o=0.4):
    o *= K_OP
    add(f'<path d="M{x-7} {y-11}h14l-7 11z" fill="none" stroke="{INK}" stroke-opacity="{o}" stroke-width="1"/>')
    line(x - 30, y, x + 60, y, o * 0.7 / K_OP)
    text(x + 12, y - 5, label, (o / K_OP) + 0.1, size=12, anchor='start')

k = W / 1920  # scale everything to the canvas width

# paper + soft light in the middle + fine grain
add(f'<defs><radialGradient id="v" cx="0.45" cy="0.45" r="0.8"><stop offset="0" stop-color="{PAPER[0]}"/><stop offset="1" stop-color="{PAPER[1]}"/></radialGradient>'
    f'<filter id="grain" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="4"/>'
    f'<feColorMatrix values="{'0 0 0 0 0.9  0 0 0 0 0.88  0 0 0 0 0.85  0 0 0 0.04 0' if NIGHT else '0 0 0 0 0.16  0 0 0 0 0.15  0 0 0 0 0.14  0 0 0 0.07 0'}"/></filter></defs>')
add(f'<rect width="{W}" height="{H}" fill="url(#v)"/>')
add(f'<g transform="scale({k})">')

# faint grid (major + minor)
for x in range(0, 1921, 24):
    line(x, 0, x, H / k, 0.035 if x % 96 else 0.07, 0.8)
for y in range(0, int(H / k) + 1, 24):
    line(0, y, 1920, y, 0.035 if y % 96 else 0.07, 0.8)

# top dimension chains
hdim(110, 700, 62, '25.00'); hdim(110, 400, 128, '12.50'); hdim(400, 700, 128, '12.50')
hdim(1180, 1600, 70, '12.60'); hdim(1600, 1860, 70, '8.80'); hdim(1260, 1640, 150, '12.50', o=0.25)
# left / right vertical dimensions
vdim(52, 330, 560, '3.00'); vdim(52, 560, 840, '8.30'); vdim(1888, 260, 620, '12.60'); vdim(1888, 620, 930, '6.80', o=0.25)
# bottom dimension
hdim(260, 760, H / k - 46, '3.00', o=0.25); hdim(1220, 1760, H / k - 46, 'R12.50', o=0.25)

# big compass arcs (right half), radial construction lines, radius notes
cx, cy = 1460, 640
for r, o in ((560, 0.18), (470, 0.22), (380, 0.14), (250, 0.12)):
    arc(cx, cy, r, 185, 355, o)
arc(cx, cy, 610, 200, 330, 0.12, dash='6 8')
for a in (205, 228, 250, 272, 300, 325, 345):
    ra = math.radians(a)
    line(cx + 120 * math.cos(ra), cy + 120 * math.sin(ra), cx + 600 * math.cos(ra), cy + 600 * math.sin(ra), 0.12)
cross(cx, cy, 16, 0.32)
text(cx + 470 * math.cos(math.radians(318)) + 26, cy + 470 * math.sin(math.radians(318)), 'R12.50', 0.5, anchor='start')
text(cx + 250 * math.cos(math.radians(212)) - 14, cy + 250 * math.sin(math.radians(212)) - 6, 'R3.20', 0.5, anchor='end')

# smaller circle studies (left)
arc(330, 300, 150, 0, 359.9, 0.13); arc(330, 300, 95, 0, 359.9, 0.1, dash='4 6')
cross(330, 300, 12, 0.34); cross(780, 250, 9, 0.3); cross(980, 120, 7, 0.28)
text(470, 220, '8.30', 0.5); line(470, 226, 420, 262, 0.25)

# leader lines with notes
for (x1, y1, x2, y2, t) in ((610, 420, 700, 380, '2.00'), (880, 300, 960, 260, '3.00'), (1040, 470, 1120, 440, '8.80'), (210, 690, 300, 650, '6.80')):
    line(x1, y1, x2, y2, 0.28)
    add(f'<circle cx="{x1}" cy="{y1}" r="2.2" fill="{INK}" fill-opacity="0.35"/>')
    line(x2, y2, x2 + 50, y2, 0.28)
    text(x2 + 25, y2 - 6, t, 0.5)

# level markers
level(120, 470, '+3.00'); level(700, 770, '+0.00'); level(1700, 300, '+8.30')

# a faint floor-plan fragment (lower left)
ox, oy = 120, H / k - 300
for (x1, y1, x2, y2) in ((0, 0, 420, 0), (420, 0, 420, 160), (0, 0, 0, 220), (0, 220, 260, 220), (180, 0, 180, 90), (260, 220, 260, 120), (300, 120, 420, 120)):
    line(ox + x1, oy + y1, ox + x2, oy + y2, 0.16, 1.4)
arc(ox + 180, oy + 90, 60, 90, 180, 0.14)  # door swing
text(ox + 90, oy + 120, 'LIVING', 0.32, size=11)
text(ox + 330, oy + 70, 'KITCHEN', 0.32, size=11)

add('</g>')
svg = f'<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}" viewBox="0 0 {W} {H}">' + ''.join(s) + '</svg>'
open(out, 'w').write(svg)
print('wrote', out)
