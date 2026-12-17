"""Make the "blue hour" frame for the hero from the night render.

  python3 scripts/make_dusk.py public/images/hero/night.jpg public/images/hero/dusk.jpg

It is the night render with its lights still off: warm, bright pixels (windows, lamps, pool glow)
are pulled down to the cool tone of their surroundings, and the frame is lifted slightly towards dusk.
In the hero, day fades to this frame first and then the lit night render fades in, so the lights "come on".
"""
import sys

import numpy as np
from PIL import Image, ImageFilter


def smoothstep(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


def main(src: str, dst: str) -> None:
    img = Image.open(src).convert("RGB")
    a = np.asarray(img, dtype=np.float32) / 255.0
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    lum = 0.2126 * r + 0.7152 * g + 0.0722 * b
    warmth = np.clip((r - b) * 2.2 + 0.25, 0, 1)  # artificial light is warm; sky and moonlight are cool
    mask = smoothstep(0.16, 0.55, lum) * warmth
    m_img = Image.fromarray((mask * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(radius=max(2, img.width // 500)))
    mask = np.asarray(m_img, dtype=np.float32)[..., None] / 255.0

    # What the lit areas would look like unlit: the surroundings, heavily blurred, with highlights clamped.
    clamp = np.minimum(a, np.percentile(lum, 55))
    fill = np.asarray(Image.fromarray((clamp * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(radius=img.width // 60)), dtype=np.float32) / 255.0
    fill = fill * np.array([0.82, 0.9, 1.08])  # cool it down
    out = a * (1 - mask) + fill * mask

    # Blue-hour lift: a touch brighter and bluer than full night.
    out = out * 1.12 + np.array([0.0, 0.012, 0.035])
    Image.fromarray((np.clip(out, 0, 1) * 255).astype(np.uint8)).save(dst, quality=86, optimize=True, progressive=True)
    print("wrote", dst)


if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2])
