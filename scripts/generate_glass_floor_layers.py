from __future__ import annotations

from dataclasses import dataclass
from pathlib import Path
from random import Random

import cv2
import numpy as np
from PIL import Image, ImageEnhance, ImageFilter


ROOT = Path(__file__).resolve().parents[1]
IMAGE_DIR = ROOT / "public" / "assets" / "images"
BACKGROUND_PATH = IMAGE_DIR / "background.jpg"
BROKEN_GLASS_PATH = IMAGE_DIR / "nomal_glass_broken.png"
GOLDEN_BROKEN_GLASS_PATH = IMAGE_DIR / "golden_glass_broken.png"
OUTPUT_TEMPLATE = "glass_floor_stage_{stage}.png"

EDGE_TOP = (552, 0)
EDGE_BOTTOM = (220, 1449)
EDGE_MARGIN = 34
LAYER_OPACITY = 0.7


@dataclass(frozen=True)
class Fragment:
    image: Image.Image
    width: int
    height: int
    area: int


@dataclass(frozen=True)
class Placement:
    stage: int
    fragment_rank: int
    x: int
    y: int
    scale: float
    rotation: float
    is_golden: bool = False
    opacity: float = 1.0


PLACEMENTS = [
    Placement(1, 0, 240, 1060, 0.32, -18),
    Placement(1, 7, 115, 950, 0.26, 14),
    Placement(1, 13, 215, 1195, 0.2, 22),
    Placement(1, 17, 70, 1150, 0.18, -10),
    Placement(1, 21, 185, 1280, 0.15, 8),
    Placement(1, 25, 55, 1035, 0.13, -24),
    Placement(1, 27, 180, 1235, 0.12, 16),
    Placement(1, 29, 235, 1115, 0.1, -8),
    Placement(1, 30, 150, 1085, 0.18, 26),
    Placement(1, 31, 45, 1240, 0.13, -16),
    Placement(1, 32, 250, 970, 0.11, 12),
    Placement(1, 33, 145, 1180, 0.12, -22),
    Placement(2, 2, 230, 800, 0.31, 20),
    Placement(2, 8, 80, 720, 0.23, -16),
    Placement(2, 12, 340, 880, 0.18, -24),
    Placement(2, 16, 160, 610, 0.17, 10),
    Placement(2, 22, 38, 855, 0.14, 6),
    Placement(2, 26, 285, 690, 0.13, 18),
    Placement(2, 28, 120, 905, 0.11, -18),
    Placement(2, 30, 35, 650, 0.1, 8),
    Placement(2, 31, 260, 760, 0.17, -10),
    Placement(2, 32, 190, 910, 0.12, 24),
    Placement(2, 33, 65, 790, 0.1, 16),
    Placement(2, 34, 220, 720, 0.19, 12),
    Placement(2, 35, 305, 820, 0.14, -18),
    Placement(2, 36, 135, 690, 0.12, -8),
    Placement(3, 1, 245, 500, 0.32, -28),
    Placement(3, 5, 80, 445, 0.25, 16),
    Placement(3, 10, 355, 625, 0.18, 26),
    Placement(3, 15, 170, 350, 0.16, -8),
    Placement(3, 23, 42, 565, 0.13, 18),
    Placement(3, 31, 305, 425, 0.12, -14),
    Placement(3, 32, 105, 585, 0.1, 22),
    Placement(3, 33, 250, 665, 0.09, -20),
    Placement(3, 34, 230, 575, 0.16, 14),
    Placement(3, 35, 135, 495, 0.12, -26),
    Placement(3, 36, 315, 705, 0.1, 18),
    Placement(4, 3, 270, 260, 0.26, 14),
    Placement(4, 6, 95, 250, 0.21, -20),
    Placement(4, 11, 365, 330, 0.16, -6),
    Placement(4, 18, 210, 215, 0.13, 24),
    Placement(4, 20, 35, 320, 0.12, -14),
    Placement(4, 34, 285, 360, 0.11, 18),
    Placement(4, 35, 155, 420, 0.1, -24),
    Placement(4, 36, 60, 205, 0.09, 12),
    Placement(5, 4, 170, 1335, 0.24, -12),
    Placement(5, 9, 90, 1355, 0.17, 18),
    Placement(5, 14, 180, 1390, 0.13, 12),
    Placement(5, 19, 160, 1420, 0.12, -20),
    Placement(5, 24, 38, 1265, 0.1, 10),
    Placement(5, 37, 130, 1270, 0.1, 20),
    Placement(5, 38, 35, 1380, 0.09, -16),
    Placement(5, 39, 85, 1420, 0.08, 12),
    Placement(1, 1, 245, 1010, 0.18, 18, True),
    Placement(2, 3, 115, 825, 0.15, -22, True),
    Placement(3, 9, 310, 545, 0.13, 10, True),
    Placement(4, 5, 135, 300, 0.12, -12, True),
    Placement(5, 11, 115, 1295, 0.11, 20, True),
]


def edge_x_at_y(y: float, height: int) -> float:
    progress = y / height
    return EDGE_TOP[0] + (EDGE_BOTTOM[0] - EDGE_TOP[0]) * progress


def is_on_floorboards(x: float, y: float, width: int, height: int) -> bool:
    return (
        0 <= x < width
        and 190 <= y < height - 24
        and x < edge_x_at_y(y, height) - EDGE_MARGIN
    )


def extract_fragments(source: Image.Image) -> list[Fragment]:
    alpha = np.array(source.getchannel("A"))
    mask = (alpha > 24).astype(np.uint8)
    count, labels, stats, _ = cv2.connectedComponentsWithStats(mask, 8)

    fragments: list[Fragment] = []
    for label in range(1, count):
        x, y, width, height, area = stats[label]
        if area < 45 or width < 5 or height < 5:
            continue

        pad = 3
        left = max(0, x - pad)
        top = max(0, y - pad)
        right = min(source.width, x + width + pad)
        bottom = min(source.height, y + height + pad)
        crop = source.crop((left, top, right, bottom))
        fragments.append(Fragment(crop, crop.width, crop.height, int(area)))

    fragments.sort(key=lambda fragment: fragment.area, reverse=True)
    return fragments


def scaled_fragment(fragment: Fragment, scale: float, rotation: float) -> Image.Image:
    width = max(1, round(fragment.width * scale))
    height = max(1, round(fragment.height * scale))
    image = fragment.image.resize((width, height), Image.Resampling.NEAREST)
    image = image.rotate(rotation, expand=True, resample=Image.Resampling.BICUBIC)
    return image


def tint_for_floor(image: Image.Image, opacity: float) -> Image.Image:
    colored = ImageEnhance.Brightness(image).enhance(0.92)
    alpha = colored.getchannel("A").point(lambda value: round(value * opacity))
    colored.putalpha(alpha)
    return colored


def paste_shadow(base: Image.Image, image: Image.Image, x: int, y: int) -> None:
    alpha = image.getchannel("A")
    shadow_alpha = alpha.point(lambda value: round(value * 0.2))
    shadow = Image.new("RGBA", image.size, (52, 31, 13, 0))
    shadow.putalpha(shadow_alpha)
    shadow = shadow.filter(ImageFilter.GaussianBlur(2.2))
    base.alpha_composite(shadow, (x + 4, y + 6))


def place_fragment(
    base: Image.Image,
    fragment: Fragment,
    placement: Placement,
    canvas_size: tuple[int, int],
) -> None:
    width, height = canvas_size
    shard = tint_for_floor(
        scaled_fragment(fragment, placement.scale, placement.rotation),
        placement.opacity,
    )
    x = placement.x - shard.width // 2
    y = placement.y - shard.height // 2

    center_x = x + shard.width / 2
    center_y = y + shard.height / 2
    if not is_on_floorboards(center_x, center_y, width, height):
        return

    paste_shadow(base, shard, x, y)
    base.alpha_composite(shard, (x, y))


def apply_layer_opacity(layer: Image.Image) -> None:
    alpha = layer.getchannel("A").point(lambda value: round(value * LAYER_OPACITY))
    layer.putalpha(alpha)


def build_layers() -> None:
    background = Image.open(BACKGROUND_PATH)
    source = Image.open(BROKEN_GLASS_PATH).convert("RGBA")
    golden_source = Image.open(GOLDEN_BROKEN_GLASS_PATH).convert("RGBA")
    fragments = extract_fragments(source)
    golden_fragments = extract_fragments(golden_source)

    if len(fragments) < 8 or len(golden_fragments) < 8:
        raise RuntimeError("Not enough glass fragments were detected.")

    rng = Random(731)
    layers: list[Image.Image] = []
    for stage in range(1, 6):
        layer = Image.new("RGBA", background.size, (0, 0, 0, 0))
        for placement in PLACEMENTS:
            if placement.stage != stage:
                continue

            source_fragments = golden_fragments if placement.is_golden else fragments
            fragment = source_fragments[placement.fragment_rank % len(source_fragments)]
            adjusted = Placement(
                stage=placement.stage,
                fragment_rank=placement.fragment_rank,
                x=placement.x + rng.randint(-5, 5),
                y=placement.y + rng.randint(-4, 4),
                scale=placement.scale,
                rotation=placement.rotation,
                is_golden=placement.is_golden,
                opacity=placement.opacity,
            )
            place_fragment(layer, fragment, adjusted, background.size)

        apply_layer_opacity(layer)
        layers.append(layer)
        output_path = IMAGE_DIR / OUTPUT_TEMPLATE.format(stage=stage)
        layer.save(output_path)
        print(output_path.relative_to(ROOT))

    preview = background.convert("RGBA")
    for layer in layers:
        preview.alpha_composite(layer)
    preview.save(IMAGE_DIR / "glass_floor_stage_preview.png")
    print((IMAGE_DIR / "glass_floor_stage_preview.png").relative_to(ROOT))


if __name__ == "__main__":
    build_layers()
