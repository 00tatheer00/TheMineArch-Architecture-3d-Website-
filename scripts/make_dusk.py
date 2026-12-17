"""Make the "blue hour" frame for the hero from the day frame.

  python3 scripts/make_dusk.py public/images/hero/day.jpg public/images/hero/dusk.jpg

Blue hour is the same courtyard, evenly lit by the fading sky with the lanterns still off:
the day frame, darkened in linear light and cooled. In the hero, day fades to this frame first
and then the lit night photograph fades in, so the lights "come on".
"""
import sys

import numpy as np
from PIL import Image


def main(src: str, dst: str) -> None:
    a = (np.asarray(Image.open(src).convert("RGB"), dtype=np.float32) / 255.0) ** 2.2
    lum = (0.2126 * a[..., 0] + 0.7152 * a[..., 1] + 0.0722 * a[..., 2])[..., None]
    a = lum + (a - lum) * 0.55  # colour drains as light fades
    a = a * 0.2 * np.array([0.72, 0.86, 1.25])  # darker and bluer
    out = np.clip(a, 0, 1) ** (1 / 2.2)
    Image.fromarray((out * 255).astype(np.uint8)).save(dst, quality=86, optimize=True, progressive=True)
    print("wrote", dst)


if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2])
