"""Relight the hero's night photograph as daylight.

  python3 scripts/make_day.py public/images/hero/night.jpg public/images/hero/day.jpg

Steps (all in linear light):
  1. lanterns and their hot spots are pulled down (lights off);
  2. the strong falloff of artificial light is compressed (guided-filter base/detail split),
     so the courtyard reads as evenly lit by sky light;
  3. exposure is lifted, colour moves from tungsten to neutral daylight, noise is cleaned;
  4. the pool becomes clear turquoise water and the palm fronds turn green.
"""
import sys

import numpy as np
from PIL import Image, ImageFilter


def smooth(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


def box(x, r):
    """Box filter via integral image (edges clamped)."""
    c = np.cumsum(np.cumsum(np.pad(x, ((r + 1, r), (r + 1, r)), mode="edge"), 0), 1)
    return (c[2 * r + 1:, 2 * r + 1:] - c[:-2 * r - 1, 2 * r + 1:] - c[2 * r + 1:, :-2 * r - 1] + c[:-2 * r - 1, :-2 * r - 1]) / (2 * r + 1) ** 2


def guided(p, r, eps):
    m = box(p, r)
    v = box(p * p, r) - m * m
    a = v / (v + eps)
    b = m - a * m
    return box(a, r) * p + box(b, r)


def blur(x, r):
    """Approximate Gaussian: three box passes."""
    k = max(1, int(round(r * 0.8)))
    for _ in range(3):
        x = box(x, k)
    return x


def main(src: str, dst: str) -> None:
    rgb = np.asarray(Image.open(src).convert("RGB"), dtype=np.float32) / 255.0
    H, W, _ = rgb.shape
    lin = rgb ** 2.2
    L = 0.2126 * lin[..., 0] + 0.7152 * lin[..., 1] + 0.0722 * lin[..., 2] + 1e-5

    # 1) lanterns / hot spots off
    hot = smooth(0.35, 0.8, L) * np.clip((lin[..., 0] - lin[..., 2]) / (lin[..., 0] + 1e-4) * 2, 0, 1)
    hot = blur(hot, W / 900)[..., None]
    lin = lin * (1 - hot) + (lin * 0.12) * hot
    L = 0.2126 * lin[..., 0] + 0.7152 * lin[..., 1] + 0.0722 * lin[..., 2] + 1e-5

    # 2) flatten the light falloff: compress the large-scale (base) log-luminance, keep detail
    logL = np.log(L)
    base = guided(logL, int(W / 40), 0.6)
    detail = logL - base
    target = base.mean() + (base - base.mean()) * 0.32
    newL = np.exp(target + detail * 1.05)

    # 3) exposure + neutral daylight colour
    ratio = (newL / L)[..., None]
    out = lin * ratio
    # white balance: tungsten → daylight
    out = out * np.array([0.56, 0.93, 1.42])
    Ln = 0.2126 * out[..., 0] + 0.7152 * out[..., 1] + 0.0722 * out[..., 2] + 1e-5
    out *= 0.30 / np.percentile(Ln, 55)  # exposure: mid-tones to a bright-day level
    gray = (0.2126 * out[..., 0] + 0.7152 * out[..., 1] + 0.0722 * out[..., 2])[..., None]
    keep = 0.62 * smooth(0.015, 0.09, gray)  # calmer chroma; near-black stays neutral (no purple shadows)
    out = gray + (out - gray) * keep
    # warm, sunlit plaster and wood keep a little warmth
    out *= np.array([1.03, 1.0, 0.96])

    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
    fx, fy = xx / W, yy / H

    # 4a) pool → clear turquoise (mask from the coping line)
    top = np.where(fx < 0.605, 0.919 - 0.17 * fx / 0.605, 0.749)
    pool = smooth(-0.004, 0.006, fy - top) * smooth(0.0, 0.01, 0.955 - fx + (fy - 0.75) * 0.3)
    pool = blur(pool, 3)[..., None]
    water = np.array([0.07, 0.26, 0.28]) * (0.5 + 1.1 * np.clip(out.mean(-1, keepdims=True) / 0.3, 0, 1.6))
    water = water * (1 - 0.35 * fy[..., None])  # deeper toward the camera
    out = out * (1 - pool * 0.72) + water * pool * 0.72

    # 4b) palm fronds (dark, upper right) → green
    L0 = (rgb ** 2.2).mean(-1)
    region = np.maximum.reduce([
        smooth(0.57, 0.6, fx) * smooth(0.31, 0.28, fy),
        smooth(0.77, 0.8, fx) * smooth(0.46, 0.43, fy),
        smooth(0.85, 0.88, fx) * smooth(0.7, 0.64, fy),
    ])
    palm = region * smooth(0.03, 0.006, blur(L0, 1.5))
    palm = blur(palm, 2)[..., None]
    leaf = np.array([0.075, 0.12, 0.055]) * (0.6 + 3 * out.mean(-1, keepdims=True))
    out = out * (1 - palm * 0.8) + leaf * palm * 0.8

    # tone map + back to sRGB, then denoise chroma (night photos are noisy once lifted)
    out = out / (1 + out * 0.35)
    srgb = np.clip(out, 0, 1) ** (1 / 2.2)
    img = Image.fromarray((srgb * 255).astype(np.uint8)).convert("YCbCr")
    y, cb, cr = img.split()
    y = y.filter(ImageFilter.MedianFilter(3))
    cb = cb.filter(ImageFilter.GaussianBlur(W / 700))
    cr = cr.filter(ImageFilter.GaussianBlur(W / 700))
    Image.merge("YCbCr", (y, cb, cr)).convert("RGB").save(dst, quality=86, optimize=True, progressive=True)
    print("wrote", dst)


if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2])
