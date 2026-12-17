"""Relight a daytime interior photo as a night render.

  python3 scripts/make_night.py garden-house public/images/project-2.jpg public/images/night/garden-house.jpg
  python3 scripts/make_night.py foundry-loft public/images/project-1.jpg public/images/night/foundry-loft.jpg

In linear light: the photo is treated as albedo and lit again by the room's own lamps (warm light pools from
each fitting, falling off with distance), the windows turn to night outside (dark sky, silhouettes, lit city
windows or garden uplights), lamps get a glow and a little bloom, then a filmic tone map and grain.
Light positions are given per scene below, in pixels of the 1376×768 source.
"""
import sys

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

WARM = np.array([1.0, 0.72, 0.42])      # ~2700 K
WARMER = np.array([1.0, 0.62, 0.3])
COOL = np.array([0.35, 0.48, 0.85])


def gauss(H, W, cx, cy, sx, sy=None):
    sy = sy or sx
    y, x = np.mgrid[0:H, 0:W].astype(np.float32)
    return np.exp(-(((x - cx) / sx) ** 2 + ((y - cy) / sy) ** 2) / 2)


def blur_f(a, r):
    m = Image.fromarray(np.clip(a * 255, 0, 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(r))
    return np.asarray(m, np.float32) / 255.0


def poly_mask(H, W, polys, blur=2):
    m = Image.new("L", (W, H), 0)
    d = ImageDraw.Draw(m)
    for p in polys:
        d.polygon(p, fill=255)
    m = m.filter(ImageFilter.GaussianBlur(blur))
    return np.asarray(m, dtype=np.float32) / 255.0


SCENES = {
    "garden-house": dict(
        ambient=0.035,
        # (x, y, sx, sy, strength, colour) — light pools on walls/floor from each fitting
        pools=[
            (268, 120, 90, 170, 1.0, WARM), (395, 230, 70, 130, 0.8, WARM), (455, 270, 60, 110, 0.6, WARM),
            (727, 330, 120, 120, 0.7, WARM), (836, 420, 170, 120, 1.5, WARMER),   # pendants over the table
            (435, 395, 70, 40, 1.4, WARMER),                                          # kitchen niche strip
            (560, 560, 420, 170, 0.75, WARM), (780, 600, 160, 100, 0.35, WARMER),     # lamps on the lounge
            (150, 300, 140, 260, 0.55, WARM),                                         # art wall wash
        ],
        bulbs=[(268, 38, 7), (395, 148, 6), (455, 205, 5), (493, 238, 5), (727, 262, 5), (857, 33, 5),
               (830, 100, 4), (812, 130, 4), (822, 338, 9), (838, 333, 9), (853, 338, 8), (797, 570, 5)],
        windows=[[(905, 0), (1376, 0), (1376, 668), (1190, 612), (1040, 560), (905, 505)], [(858, 128), (905, 128), (905, 255), (858, 255)]],
        outside="garden",
        # furniture standing in front of the glass stays inside (told apart from the garden by colour)
        foreground=[
            [(1030, 460), (1078, 463), (1072, 548), (1024, 542)], [(912, 498), (1066, 503), (1062, 566), (912, 560)],   # chair 1: back, seat + arms
            [(1098, 476), (1172, 480), (1164, 580), (1082, 574)], [(955, 538), (1174, 543), (1168, 618), (960, 612)],  # chair 2
        ],
        uplights=[(1150, 300, 70, 110), (1300, 250, 80, 120), (985, 330, 45, 80)],
    ),
    "foundry-loft": dict(
        ambient=0.03,
        pools=[
            (712, 330, 330, 260, 1.7, WARM),                                          # chandelier
            (570, 330, 60, 90, 0.6, WARM), (715, 330, 70, 100, 0.7, WARM), (855, 330, 60, 90, 0.6, WARM),
            (700, 560, 480, 180, 0.9, WARM),                                          # pool on the sofa + rug
            (1230, 420, 160, 260, 0.35, WARMER),                                      # plant corner
            (1180, 260, 200, 250, 0.35, WARM), (60, 300, 90, 280, 0.25, WARMER),     # wall grazing
        ],
        bulbs=[(632, 183, 10), (664, 160, 10), (715, 157, 11), (762, 172, 10), (790, 178, 9), (686, 190, 9),
               (737, 193, 9), (668, 208, 8), (712, 216, 8), (752, 206, 8), (570, 270, 5), (715, 270, 5), (855, 270, 5), (775, 5, 5)],
        windows=[[(198, 100), (375, 190), (375, 500), (198, 525)], [(99, 35), (112, 35), (112, 552), (99, 552)]],
        outside="city",
        uplights=[],
    ),
}


def main(scene: str, src: str, dst: str) -> None:
    cfg = SCENES[scene]
    img = Image.open(src).convert("RGB")
    W, H = img.size
    alb = (np.asarray(img, dtype=np.float32) / 255.0) ** 2.2
    lum = alb @ np.array([0.2126, 0.7152, 0.0722])
    rng = np.random.default_rng(7)

    # ---- interior relit by its own lamps
    light = np.ones((H, W, 3), np.float32) * cfg["ambient"] * np.array([0.75, 0.72, 0.8])
    for x, y, sx, sy, k, col in cfg["pools"]:
        light += gauss(H, W, x, y, sx, sy)[..., None] * k * col
    room = alb * light * 1.05

    # ---- windows: night outside
    win = poly_mask(H, W, cfg["windows"], blur=1.2)
    if cfg.get("foreground"):
        fg = poly_mask(H, W, cfg["foreground"], blur=1)
        green = alb[..., 1] - (alb[..., 0] + alb[..., 2]) / 2
        outside_px = np.clip((green - 0.01) * 60, 0, 1) + np.clip((lum - 0.55) * 8, 0, 1)
        outside_px = blur_f(np.clip(outside_px, 0, 1), 1.2)
        win = win * (1 - fg * (1 - outside_px))
    win = win[..., None]
    yy = np.mgrid[0:H, 0:W][0].astype(np.float32) / H
    sky = np.stack([0.006 + 0.01 * yy, 0.009 + 0.014 * yy, 0.025 + 0.03 * yy], -1)
    if cfg["outside"] == "garden":
        # foliage keeps a whisper of its shape; trees lit by garden uplights
        out = sky * 0.35 + alb * np.array([0.01, 0.016, 0.024])
        for x, y, sx, sy in cfg["uplights"]:
            g = gauss(H, W, x, y, sx, sy)[..., None] ** 1.6
            out += alb * g * np.array([0.5, 0.6, 0.3]) * 0.22
        # lawn edge catches a little light from the room
        out += alb * gauss(H, W, 1000, 560, 300, 60)[..., None] * WARM * 0.12
    else:
        # sky vs. buildings from the day photo: bright = sky (city glow near the horizon), darker = buildings
        bld = np.clip((0.42 - lum) * 6, 0, 1)
        bld = blur_f(bld, 1.5)[..., None]
        glowsky = sky + np.stack([0.03 * yy ** 3, 0.018 * yy ** 3, 0.03 * yy ** 3], -1)
        out = glowsky * (1 - bld) + alb * 0.006 * bld
        # lit windows: small 2×3 px rectangles, sparse, only inside buildings
        win_px = np.zeros((H, W), np.float32)
        for _ in range(int(W * H * 0.0012)):
            x, y = int(rng.integers(0, W - 3)), int(rng.integers(0, H - 4))
            win_px[y:y + 3, x:x + 2] = rng.uniform(0.25, 1.0)
        out += (win_px[..., None] * (bld > 0.7)) * np.where(rng.random((H, W, 1)) > 0.25, WARM, COOL) * 0.35
    # the glass keeps a faint warm reflection of the room
    refl = np.asarray(Image.fromarray(np.clip(room / (1 + room) * 255, 0, 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(18)), np.float32) / 255
    out = out + (refl ** 2.2) * 0.12
    res = room * (1 - win) + out * win
    # window frames stay dark metal, not glowing
    frames = np.clip((0.06 - lum) * 25, 0, 1)[..., None] * win
    res = res * (1 - frames * 0.6)

    # ---- lamp glows + bloom
    glow = np.zeros_like(res)
    for x, y, r in cfg["bulbs"]:
        glow += gauss(H, W, x, y, r)[..., None] * np.array([1.0, 0.85, 0.62]) * 6
        glow += gauss(H, W, x, y, r * 5)[..., None] * WARM * 0.25
    res = res + glow
    bright = np.clip(res - 0.9, 0, None)
    bloom = np.asarray(Image.fromarray(np.clip(bright / 4 * 255, 0, 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(14)), np.float32) / 255 * 4
    res = res + bloom * 0.35

    # ---- filmic tone map, vignette, grain
    res = res / (1 + res * 0.8) * 1.2
    vig = 1 - 0.35 * (((np.mgrid[0:H, 0:W][1] / W - 0.5) ** 2 + (np.mgrid[0:H, 0:W][0] / H - 0.5) ** 2) * 2)
    res = res * vig[..., None]
    srgb = np.clip(res, 0, 1) ** (1 / 2.2)
    srgb = srgb + rng.normal(0, 0.008, srgb.shape)
    Image.fromarray((np.clip(srgb, 0, 1) * 255).astype(np.uint8)).save(dst, quality=88, optimize=True, progressive=True)
    print("wrote", dst)


if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2], sys.argv[3])
