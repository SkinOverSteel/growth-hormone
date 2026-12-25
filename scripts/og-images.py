#!/usr/bin/env python3
"""Write simple Open Graph cards that match the existing wordmark treatment."""

from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "public"
WIDTH, HEIGHT = 1200, 630
BG = (243, 243, 246)
FG = (23, 24, 28)
ACCENT = (138, 28, 59)
MUTED = (94, 95, 105)
RULE = (196, 196, 202)

SERIF = "/usr/share/fonts/truetype/liberation/LiberationSerif-Regular.ttf"
SANS = "/usr/share/fonts/truetype/macos/Inter-Regular.ttf"


def draw_card(path: Path, kicker: str, footnote: str) -> None:
    image = Image.new("RGB", (WIDTH, HEIGHT), BG)
    draw = ImageDraw.Draw(image)
    wordmark = ImageFont.truetype(SERIF, 92)
    super_font = ImageFont.truetype(SERIF, 36)
    body = ImageFont.truetype(SANS, 28)
    small = ImageFont.truetype(SANS, 24)

    title = "growth-hormone"
    title_box = draw.textbbox((0, 0), title, font=wordmark)
    title_w = title_box[2] - title_box[0]
    x = 88
    y = 210
    draw.text((x, y), title, font=wordmark, fill=FG)
    draw.text((x + title_w + 8, y - 8), "[1]", font=super_font, fill=ACCENT)
    draw.line((x, y + 130, x + 280, y + 130), fill=RULE, width=2)
    draw.text((x, y + 158), "[1]", font=small, fill=ACCENT)
    draw.text((x + 42, y + 156), kicker, font=body, fill=FG)
    draw.text((x + 42, y + 196), footnote, font=body, fill=MUTED)
    image.save(path, "PNG")


def main() -> None:
    draw_card(
        OUT / "og-molecule.png",
        "Molecule",
        "Source-linked growth hormone molecule claims.",
    )
    draw_card(
        OUT / "og-products.png",
        "Products",
        "US growth hormone products, including historical records.",
    )


if __name__ == "__main__":
    main()
