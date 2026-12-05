# /// script
# dependencies = ["pillow"]
# ///
"""Normalise an experience logo: trim to the mark, centre it on a white square with an even margin.
Usage: uv run scripts/logo.py <src.png> <dst.png>  (idempotent; dst may equal src)"""
import sys
from PIL import Image, ImageChops

MARGIN, SIZE = 0.18, 256

src, dst = sys.argv[1:3]
im = Image.open(src).convert("RGBA")
flat = Image.new("RGBA", im.size, "white")
flat.alpha_composite(im)
flat = flat.convert("RGB")
# near-white counts as background, so faint app-icon plates (Libra) get trimmed too
diff = ImageChops.difference(flat, Image.new("RGB", flat.size, "white")).convert("L")
bbox = diff.point(lambda v: 255 if v > 24 else 0).getbbox()
assert bbox, f"{src} is blank"
mark = flat.crop(bbox)
inner = round(SIZE * (1 - 2 * MARGIN))
scale = inner / max(mark.size)
mark = mark.resize((max(1, round(mark.width * scale)), max(1, round(mark.height * scale))), Image.LANCZOS)
out = Image.new("RGB", (SIZE, SIZE), "white")
out.paste(mark, ((SIZE - mark.width) // 2, (SIZE - mark.height) // 2))
out.save(dst)
