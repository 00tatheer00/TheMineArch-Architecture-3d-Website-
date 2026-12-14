"""Procedural PBR textures for the Residence 07 real-time model.

Everything here is generated from noise, so the studio owns every pixel.
All maps tile seamlessly (noise is synthesised in the frequency domain).

    python3 scripts/make_textures.py      ->  public/textures/*.webp
"""
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

OUT = Path(__file__).resolve().parent.parent / "public" / "textures"
OUT.mkdir(parents=True, exist_ok=True)
rng = np.random.default_rng(7)


# ----------------------------------------------------------------- helpers
def fbm(n, beta=2.0, seed=None, aniso=(1.0, 1.0)):
    """Tileable 1/f^beta noise in [0,1]. aniso stretches features (x, y)."""
    r = np.random.default_rng(seed) if seed is not None else rng
    white = r.standard_normal((n, n))
    fx = np.fft.fftfreq(n)[None, :] * aniso[0]
    fy = np.fft.fftfreq(n)[:, None] * aniso[1]
    f = np.sqrt(fx * fx + fy * fy)
    f[0, 0] = 1
    spec = np.fft.fft2(white) / f ** (beta / 2)
    spec[0, 0] = 0
    out = np.real(np.fft.ifft2(spec))
    out -= out.min()
    return out / out.max()


def band(n, lo, hi, seed=None, aniso=(1.0, 1.0)):
    """Tileable band-passed noise (features between lo..hi cycles per tile)."""
    r = np.random.default_rng(seed) if seed is not None else rng
    white = r.standard_normal((n, n))
    fx = np.fft.fftfreq(n)[None, :] * n * aniso[0]
    fy = np.fft.fftfreq(n)[:, None] * n * aniso[1]
    f = np.sqrt(fx * fx + fy * fy)
    mask = np.exp(-(((np.log(f + 1e-6) - np.log((lo + hi) / 2)) / np.log(hi / lo + 1.001)) ** 2) * 2)
    out = np.real(np.fft.ifft2(np.fft.fft2(white) * mask))
    out -= out.min()
    return out / out.max()


def normal_from_height(h, strength=4.0):
    dx = (np.roll(h, -1, 1) - np.roll(h, 1, 1)) * strength
    dy = (np.roll(h, -1, 0) - np.roll(h, 1, 0)) * strength
    nz = np.ones_like(h)
    l = np.sqrt(dx * dx + dy * dy + nz * nz)
    n = np.dstack([-dx / l, dy / l, nz / l])  # OpenGL convention (+Y up)
    return ((n * 0.5 + 0.5) * 255).astype(np.uint8)


def colorize(t, stops):
    """Map t in [0,1] through colour stops [(pos, (r,g,b)), ...]."""
    t = np.clip(t, 0, 1)
    out = np.zeros(t.shape + (3,))
    pos = [p for p, _ in stops]
    for c in range(3):
        out[..., c] = np.interp(t, pos, [col[c] for _, col in stops])
    return out


def save(arr, name, q=82, mode="RGB"):
    img = Image.fromarray(np.clip(arr, 0, 255).astype(np.uint8), mode)
    if name.endswith("_n"):  # normal maps: half resolution is plenty and much lighter
        img = img.resize((max(256, img.width // 2),) * 2, Image.LANCZOS)
        q = 72
    img.save(OUT / f"{name}.webp", quality=q, method=6)
    print(f"  {name}.webp  {img.size}  {(OUT / f'{name}.webp').stat().st_size // 1024} KB")


# ------------------------------------------------------------------ grass
def grass(n=1024):
    macro = fbm(n, 2.6, seed=1)
    mid = band(n, 20, 60, seed=2)
    fine = band(n, 180, 420, seed=3, aniso=(1.0, 0.55))  # slightly directional blades
    dry = np.clip((fbm(n, 2.2, seed=4) - 0.62) * 3.0, 0, 1)
    t = 0.45 * macro + 0.25 * mid + 0.30 * fine
    col = colorize(t, [(0.0, (46, 64, 30)), (0.45, (78, 104, 46)), (0.7, (104, 130, 60)), (1.0, (142, 158, 84))])
    straw = np.array([150, 142, 92])
    col = col * (1 - dry[..., None] * 0.55) + straw * dry[..., None] * 0.55
    # bright blade tips
    tips = np.clip((fine - 0.72) * 4, 0, 1)[..., None]
    col = col * (1 - tips * 0.3) + np.array([170, 182, 110]) * tips * 0.3
    save(col, "grass")
    save(normal_from_height(fine * 0.7 + mid * 0.3, 3.0), "grass_n")


# --------------------------------------------------- board-formed concrete
def concrete(n=1024):
    boards = 8  # horizontal formwork boards per tile
    y = np.arange(n)[:, None] / n * boards
    seam = np.exp(-((y - np.round(y)) ** 2) / 0.0006)  # thin board joints
    grain = band(n, 30, 140, seed=11, aniso=(0.12, 1.0))  # stretched along boards
    board_tone = np.floor(y) * 0.61 % 1.0  # each board a slightly different tone
    blotch = fbm(n, 2.4, seed=12)
    pores = np.clip((band(n, 250, 500, seed=13) - 0.8) * 5, 0, 1)
    t = 0.52 + (blotch - 0.5) * 0.28 + (grain - 0.5) * 0.12 + (board_tone - 0.5) * 0.06 - seam * 0.18 - pores * 0.12
    col = colorize(t, [(0.0, (120, 116, 110)), (0.5, (178, 173, 165)), (1.0, (214, 209, 200))])
    save(col, "concrete")
    h = grain * 0.4 + blotch * 0.2 - seam * 0.9 - pores * 0.5
    save(normal_from_height(h, 2.2), "concrete_n")


# --------------------------------------------- vertical timber cladding
def timber(n=1024):
    boards = 10
    x = np.arange(n)[None, :] / n * boards
    idx = np.floor(x)
    gap = np.exp(-((x - np.round(x)) ** 2) / 0.0005)
    grain = band(n, 40, 220, seed=21, aniso=(1.0, 0.06))  # long vertical grain
    rings = np.sin((x * 9 + fbm(n, 2.0, seed=22) * 6) * 3.1) * 0.5 + 0.5
    tone = (np.sin(idx * 12.9898) * 43758.5453) % 1.0
    t = 0.5 + (grain - 0.5) * 0.45 + (rings - 0.5) * 0.12 + (tone - 0.5) * 0.25
    col = colorize(t, [(0.0, (88, 56, 34)), (0.5, (150, 104, 66)), (1.0, (196, 150, 104))])
    col *= (1 - gap[..., None] * 0.75)
    save(col, "timber")
    save(normal_from_height(grain * 0.5 - gap * 1.2, 2.5), "timber_n")


# --------------------------------------------------- oak floorboards
def oakfloor(n=1024):
    rows = 8
    y = np.arange(n)[:, None] / n * rows
    row = np.floor(y)
    offs = (np.sin(row * 7.13) * 0.5 + 0.5)
    xb = (np.arange(n)[None, :] / n * 2 + offs) % 1.0  # two boards per row, staggered
    seam = np.maximum(np.exp(-((y - np.round(y)) ** 2) / 0.0004), np.exp(-((xb - np.round(xb)) ** 2) / 0.00008))
    grain = band(n, 40, 260, seed=31, aniso=(0.05, 1.0))
    tone = (np.sin((row * 3.7 + np.floor(xb * 0 + offs * 10)) * 12.9898) * 43758.5453) % 1.0
    t = 0.55 + (grain - 0.5) * 0.4 + (tone - 0.5) * 0.18
    col = colorize(t, [(0.0, (120, 88, 58)), (0.5, (176, 138, 98)), (1.0, (214, 180, 138))])
    col *= (1 - seam[..., None] * 0.5)
    save(col, "oakfloor")


# ------------------------------------------- travertine / limestone pavers
def pavers(n=1024):
    cols, rows = 2, 4  # 1200 x 600 format, stretcher bond
    y = np.arange(n)[:, None] / n * rows
    r = np.floor(y)
    x = (np.arange(n)[None, :] / n * cols + (r % 2) * 0.5) % 1.0
    joint = np.maximum(np.exp(-((y - np.round(y)) ** 2) / 0.00025), np.exp(-((x - np.round(x)) ** 2) / 0.0001))
    vein = band(n, 6, 30, seed=41, aniso=(1.0, 0.18))
    veins = np.exp(-((vein - 0.5) ** 2) / 0.0012) * 0.5
    pits = np.clip((band(n, 200, 480, seed=42) - 0.83) * 6, 0, 1)
    tone = (np.sin((r * 5.3 + np.floor(np.arange(n)[None, :] / n * cols + (r % 2) * 0.5)) * 12.9898) * 43758.5453) % 1.0
    blot = fbm(n, 2.5, seed=43)
    t = 0.62 + (blot - 0.5) * 0.2 + (tone - 0.5) * 0.08 - veins * 0.25 - pits * 0.25 - joint * 0.35
    col = colorize(t, [(0.0, (150, 138, 120)), (0.6, (212, 200, 180)), (1.0, (232, 224, 208))])
    save(col, "pavers")
    save(normal_from_height(blot * 0.15 - pits * 0.6 - joint * 1.0, 2.5), "pavers_n")


# --------------------------------------------------------------- gravel
def gravel(n=512):
    img = Image.new("RGB", (n, n), (150, 144, 134))
    d = ImageDraw.Draw(img)
    r = np.random.default_rng(51)
    for _ in range(9000):
        x, y = r.uniform(0, n, 2)
        s = r.uniform(1.5, 5)
        g = int(r.uniform(110, 215))
        c = (g, int(g * 0.97), int(g * 0.92))
        for ox in (-n, 0, n):
            for oy in (-n, 0, n):
                d.ellipse([x + ox - s, y + oy - s * 0.8, x + ox + s, y + oy + s * 0.8], fill=c)
    a = np.asarray(img.filter(ImageFilter.GaussianBlur(0.6))).astype(float)
    save(a, "gravel")


# ------------------------------------------------------------- water
def water(n=512):
    h = np.zeros((n, n))
    yy, xx = np.mgrid[0:n, 0:n] / n
    r = np.random.default_rng(61)
    for _ in range(26):  # sum of integer-frequency waves -> tileable
        kx, ky = r.integers(-9, 10, 2)
        if kx == 0 and ky == 0:
            continue
        amp = 1.0 / np.hypot(kx, ky) ** 1.2
        h += amp * np.sin(2 * np.pi * (kx * xx + ky * yy) + r.uniform(0, 6.28))
    h += band(n, 20, 60, seed=62) * 0.6
    save(normal_from_height((h - h.min()) / np.ptp(h), 6.0), "water_n")


# ----------------------------------------------------- hedge / foliage
def hedge(n=512):
    leaves = band(n, 50, 120, seed=71)
    clumps = fbm(n, 2.6, seed=72)
    t = 0.55 * leaves + 0.45 * clumps
    holes = np.clip((0.3 - leaves) * 4, 0, 1)
    col = colorize(t, [(0.0, (22, 36, 18)), (0.5, (52, 78, 36)), (1.0, (104, 132, 66))])
    col *= (1 - holes[..., None] * 0.6)
    save(col, "hedge")
    save(normal_from_height(leaves * 0.8 + clumps * 0.4, 5.0), "hedge_n")


# ----------------------------------------------- leaf cluster (alpha)
def leaves(n=512, ss=3):
    """Eucalyptus / olive-like twig clusters on a transparent card."""
    N = n * ss
    img = Image.new("RGBA", (N, N), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    r = np.random.default_rng(81)
    palette = [(62, 84, 46), (78, 100, 58), (96, 116, 70), (114, 128, 82), (70, 92, 64), (128, 138, 96)]
    for _ in range(240):
        cx, cy = (0.5 + r.normal(0, 0.17, 2).clip(-0.36, 0.36)) * N
        ang = r.uniform(0, np.pi * 2)
        L = r.uniform(0.07, 0.13) * N
        W = L * r.uniform(0.22, 0.32)
        c = palette[r.integers(len(palette))]
        shade = r.uniform(0.75, 1.15)
        c = tuple(int(min(255, v * shade)) for v in c) + (255,)
        # lanceolate leaf polygon
        ts = np.linspace(0, 1, 18)
        half = np.sin(np.pi * ts) ** 0.8 * W / 2
        pts = [(t * L, h) for t, h in zip(ts, half)] + [(t * L, -h) for t, h in zip(ts[::-1], half[::-1])]
        ca, sa = np.cos(ang), np.sin(ang)
        poly = [(cx + x * ca - y * sa, cy + x * sa + y * ca) for x, y in pts]
        d.polygon(poly, fill=c)
        # midrib
        d.line([(cx, cy), (cx + L * ca, cy + L * sa)], fill=tuple(int(v * 0.8) for v in c[:3]) + (255,), width=ss)
    img = img.resize((n, n), Image.LANCZOS)
    a = np.asarray(img).astype(float)
    # Fill the colour under transparent pixels with leaf green, so texture filtering
    # never bleeds a foreign colour into the leaf edges (WebP would otherwise rewrite it).
    a[..., :3] = np.where(a[..., 3:4] < 8, np.array([78, 98, 56]), a[..., :3])
    Image.fromarray(a.astype(np.uint8), "RGBA").save(OUT / "leaves.webp", quality=86, method=6, exact=True)
    print("  leaves.webp", (OUT / "leaves.webp").stat().st_size // 1024, "KB")


def bark(n=256):
    g = band(n, 8, 60, seed=91, aniso=(1.0, 0.1))
    col = colorize(g * 0.7 + fbm(n, 2, seed=92) * 0.3, [(0, (58, 48, 40)), (0.5, (104, 92, 80)), (1, (150, 140, 126))])
    save(col, "bark")


if __name__ == "__main__":
    print("Generating textures →", OUT)
    for fn in (grass, concrete, timber, oakfloor, pavers, gravel, water, hedge, leaves, bark):
        fn()
