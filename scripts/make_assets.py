"""Generate site assets with Python (Pillow + NumPy).

  python3 scripts/make_assets.py

Outputs into public/images:
  sketch-living.jpg   – pencil "concept sketch" of the hero interior (for the sketch → render slider)
  materials/*.jpg     – procedural, seamless-looking material swatches for the Material Library
"""
from pathlib import Path

import numpy as np
from PIL import Image, ImageFilter, ImageOps

ROOT = Path(__file__).resolve().parent.parent
IMG = ROOT / "public" / "images"
MAT = IMG / "materials"
MAT.mkdir(parents=True, exist_ok=True)
RNG = np.random.default_rng(2007)
N = 640  # swatch size


# --------------------------------------------------------------------------- sketch
def pencil_sketch(src: Path, dst: Path) -> None:
    """Colour-dodge pencil sketch on warm paper: soft graphite tone + fine construction lines."""
    img = ImageOps.grayscale(Image.open(src).convert("RGB")).filter(ImageFilter.MedianFilter(5))
    gray = np.asarray(img, dtype=np.float32)
    blur = np.asarray(ImageOps.invert(img).filter(ImageFilter.GaussianBlur(22)), dtype=np.float32)
    dodge = np.clip(gray * 255.0 / np.maximum(255.0 - blur, 1.0), 0, 255) / 255.0
    edges = np.asarray(img.filter(ImageFilter.GaussianBlur(0.8)).filter(ImageFilter.FIND_EDGES), dtype=np.float32) / 255.0
    lines = 1.0 - np.clip((edges - 0.05) * 3.0, 0, 1)
    tone = 1.0 - (1.0 - dodge) * 0.55  # keep shading light and airy
    sketch = np.minimum(tone, lines)
    sketch = 1.0 - (1.0 - sketch) ** 1.15 * 0.9
    hatch = (np.sin((np.arange(sketch.shape[1])[None, :] + np.arange(sketch.shape[0])[:, None]) * 0.9) > 0.6)
    sketch = np.where((dodge < 0.55) & hatch, sketch * 0.9, sketch)  # light diagonal hatching in shadows
    sketch = np.clip(sketch + RNG.normal(0, 0.02, sketch.shape), 0, 1)
    paper = np.array([243, 240, 233], dtype=np.float32)
    graphite = np.array([52, 50, 48], dtype=np.float32)
    out = graphite + (paper - graphite) * sketch[..., None]
    Image.fromarray(out.astype(np.uint8)).save(dst, quality=82, optimize=True, progressive=True)


# --------------------------------------------------------------------------- noise helpers
def value_noise(n: int, cells: int, seed: int) -> np.ndarray:
    r = np.random.default_rng(seed)
    grid = r.random((cells + 1, cells + 1))
    grid[-1, :] = grid[0, :]
    grid[:, -1] = grid[:, 0]  # tileable
    x = np.linspace(0, cells, n, endpoint=False)
    xi = x.astype(int)
    xf = x - xi
    xf = xf * xf * (3 - 2 * xf)
    a = grid[xi][:, xi]
    b = grid[xi + 1][:, xi]
    c = grid[xi][:, xi + 1]
    d = grid[xi + 1][:, xi + 1]
    top = a + (c - a) * xf[None, :]
    bot = b + (d - b) * xf[None, :]
    return top + (bot - top) * xf[:, None]


def fbm(n: int, base: int, octaves: int, seed: int) -> np.ndarray:
    out = np.zeros((n, n))
    amp, total = 1.0, 0.0
    for o in range(octaves):
        out += value_noise(n, base * 2**o, seed + o) * amp
        total += amp
        amp *= 0.5
    return out / total


def to_img(arr: np.ndarray) -> Image.Image:
    return Image.fromarray(np.clip(arr, 0, 255).astype(np.uint8))


def tint(v: np.ndarray, lo, hi) -> np.ndarray:
    lo, hi = np.array(lo, float), np.array(hi, float)
    return lo + (hi - lo) * v[..., None]


# --------------------------------------------------------------------------- materials
def concrete():
    v = fbm(N, 4, 6, 1) * 0.7 + fbm(N, 32, 3, 9) * 0.3
    pores = (RNG.random((N, N)) > 0.9965).astype(float)
    pores = np.asarray(to_img(pores * 255).filter(ImageFilter.GaussianBlur(1.1)), float) / 255
    v = np.clip(v - pores * 1.6, 0, 1)
    # board-formed horizontal bands
    y = np.linspace(0, 1, N)[:, None]
    v = v * 0.9 + 0.06 * (np.abs(np.sin(y * np.pi * 4)) ** 8)
    return tint(v, (120, 118, 114), (196, 193, 187))


def oak():
    y, x = np.mgrid[0:N, 0:N] / N
    warp = fbm(N, 3, 4, 21) * 6
    rings = np.sin((x * 12 + warp) * np.pi) * 0.5 + 0.5
    fine = fbm(N, 64, 2, 33)
    v = rings * 0.3 + fine * 0.35 + fbm(N, 2, 3, 5) * 0.35
    return tint(v, (139, 98, 62), (204, 162, 116))


def travertine():
    y, x = np.mgrid[0:N, 0:N] / N
    veins = np.abs(np.sin((y * 9 + fbm(N, 3, 5, 41) * 2.2) * np.pi))
    veins = 1 - np.exp(-veins * 7)
    holes = value_noise(N, 48, 77) > 0.86
    v = veins * 0.6 + fbm(N, 6, 5, 43) * 0.4
    v = np.where(holes, v * 0.72, v)
    return tint(v, (186, 165, 134), (233, 222, 203))


def brass():
    y, x = np.mgrid[0:N, 0:N] / N
    streak = value_noise(N, 220, 55).T  # brushed: stretch noise along x
    streak = np.asarray(to_img(streak * 255).filter(ImageFilter.BoxBlur(0)), float) / 255
    sheen = 0.55 + 0.45 * np.cos((x - 0.35) * 2.4)
    v = sheen * 0.75 + streak * 0.25
    return tint(v, (120, 86, 38), (232, 190, 118))


def linen():
    y, x = np.mgrid[0:N, 0:N]
    warp = (np.sin(x * 2 * np.pi / 5) * 0.5 + 0.5)
    weft = (np.sin(y * 2 * np.pi / 5) * 0.5 + 0.5)
    slub = fbm(N, 40, 2, 61)
    v = (warp * 0.5 + weft * 0.5) * 0.35 + slub * 0.35 + fbm(N, 5, 3, 62) * 0.3
    return tint(v, (186, 180, 168), (232, 228, 219))


def terrazzo():
    base = tint(fbm(N, 8, 4, 71) * 0.4 + 0.6, (214, 209, 200), (238, 235, 229))
    img = to_img(base)
    from PIL import ImageDraw

    d = ImageDraw.Draw(img)
    palette = [(52, 52, 52), (150, 120, 90), (196, 160, 112), (120, 128, 124), (230, 170, 80)]
    for _ in range(900):
        cx, cy = RNG.integers(0, N, 2)
        r = float(RNG.choice([2, 3, 4, 6, 9], p=[0.35, 0.3, 0.2, 0.1, 0.05]))
        pts = [
            (cx + r * np.cos(a) * RNG.uniform(0.6, 1.3), cy + r * np.sin(a) * RNG.uniform(0.6, 1.3))
            for a in np.linspace(0, 2 * np.pi, 6, endpoint=False)
        ]
        d.polygon(pts, fill=tuple(int(c) for c in palette[RNG.integers(0, len(palette))]))
    return np.asarray(img, float)


def smoked_glass():
    y, x = np.mgrid[0:N, 0:N] / N
    v = 0.25 + 0.5 * np.exp(-((x - 0.3) ** 2 + (y - 0.25) ** 2) * 6) + fbm(N, 3, 3, 91) * 0.15
    streak = np.clip(1 - np.abs((x + y) - 0.9) * 9, 0, 1) * 0.35
    return tint(np.clip(v + streak, 0, 1), (38, 40, 42), (120, 124, 126))


def main():
    pencil_sketch(IMG / "hero-bg.jpg", IMG / "sketch-living.jpg")
    for name, fn in {
        "concrete": concrete,
        "oak": oak,
        "travertine": travertine,
        "brass": brass,
        "linen": linen,
        "terrazzo": terrazzo,
        "smoked-glass": smoked_glass,
    }.items():
        arr = fn()
        to_img(arr).save(MAT / f"{name}.jpg", quality=82, optimize=True, progressive=True)
        print("wrote", name)
    print("wrote sketch-living.jpg")


if __name__ == "__main__":
    main()
