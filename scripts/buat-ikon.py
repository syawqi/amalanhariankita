"""Temporary placeholder icons: cream square with the initials "AAM" in Karla Bold.

The owner has not chosen a logo yet. Replace public/icons/* and public/favicon.svg
when one exists. Needs Pillow (pip install pillow); run: python3 scripts/buat-ikon.py
"""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

akar = Path(__file__).resolve().parent.parent
LATAR = (0xF6, 0xF3, 0xEA)
TINTA = (0x17, 0x72, 0x7B)


def gambar(ukuran: int, lebar_teks: float) -> Image.Image:
    """lebar_teks: share of the canvas width the text should fill."""
    img = Image.new("RGB", (ukuran, ukuran), LATAR)
    huruf = ImageFont.truetype(str(akar / "public/fonts/Karla-wght.ttf"), 100)
    huruf.set_variation_by_axes([700])
    kotak = huruf.getbbox("AAM")
    skala = ukuran * lebar_teks / (kotak[2] - kotak[0])
    huruf = ImageFont.truetype(str(akar / "public/fonts/Karla-wght.ttf"), round(100 * skala))
    huruf.set_variation_by_axes([700])
    kotak = huruf.getbbox("AAM")
    x = (ukuran - (kotak[2] - kotak[0])) / 2 - kotak[0]
    y = (ukuran - (kotak[3] - kotak[1])) / 2 - kotak[1]
    ImageDraw.Draw(img).text((x, y), "AAM", font=huruf, fill=TINTA)
    return img


keluar = akar / "public/icons"
keluar.mkdir(exist_ok=True)
gambar(192, 0.62).save(keluar / "icon-192.png")
gambar(512, 0.62).save(keluar / "icon-512.png")
# Maskable: all content inside the central 80% circle (safe zone), so text spans at most ~50%.
gambar(512, 0.50).save(keluar / "icon-maskable-512.png")
