#!/usr/bin/env python3
"""Build WebP/AVIF display sets from public artwork JPEGs."""

from __future__ import annotations

import json
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
PUBLIC = ROOT / "public" / "assets"
OUT = PUBLIC / "opt"
REPORT = ROOT / "scripts" / "image-sizes.json"
PICTURES_TS = ROOT / "src" / "data" / "pictures.ts"

SOURCES = [
    "rob-en-raf-modern-frituur-brak.jpg",
    "rope-proces-3panel-riso.jpg",
    "the-waves.jpg",
    "bilbo-nunchuck-with-fluffy-socks.jpg",
    "nomsayin.png",
    "el-banyo-es-guytarded.jpg",
    "el-banyo/bia-cap.jpg",
    "el-banyo/no-hat.jpg",
    "cafe-14.jpg",
    "cafe-14/01-portrait-closeup.jpg",
    "cafe-14/02-tapestry-neon-green.jpg",
    "cafe-14/03-tapestry-muted-green.jpg",
    "cafe-14/03b-green-lock-sausage.jpg",
    "cafe-14/04-ra-midground-and-bread.jpg",
    "cafe-14/05-villalobos-huichilobos-ra-above.jpg",
    "onzekeringskastjes-6panel.jpg",
    "stamps/watermark-full.jpg",
    "stamps/watermark-mini.jpg",
    "stamps/irv-full.jpg",
    "stamps/irv-mini.jpg",
    "stamps/windy-full.jpg",
    "stamps/windy-mini.jpg",
    "stamps/dei-full.jpg",
    "stamps/dei-mini.jpg",
]

WIDTHS = (640, 960, 1280, 1600)
THUMB = 400


def slug_for(rel: str) -> str:
    return (
        rel.replace("/", "-")
        .replace(".jpg", "")
        .replace(".jpeg", "")
        .replace(".png", "")
    )


def resize(im: Image.Image, width: int) -> Image.Image:
    if im.width <= width:
        return im.convert("RGB")
    height = round(im.height * (width / im.width))
    return im.convert("RGB").resize((width, height), Image.Resampling.LANCZOS)


def save_webp(im: Image.Image, path: Path, quality: int) -> None:
    im.save(path, "WEBP", quality=quality, method=6)


def save_avif(im: Image.Image, path: Path, quality: int) -> None:
    im.save(path, "AVIF", quality=quality, speed=6)


def main() -> None:
    OUT.mkdir(parents=True, exist_ok=True)
    records: dict[str, dict] = {}
    before_total = 0
    after_total = 0

    for rel in SOURCES:
        src = PUBLIC / rel
        if not src.exists():
            raise SystemExit(f"missing {src}")
        original_bytes = src.stat().st_size
        before_total += original_bytes
        im = Image.open(src)
        slug = slug_for(rel)
        widths: list[int] = []
        for target in WIDTHS:
            w = min(target, im.width)
            if w not in widths:
                widths.append(w)
        if im.width not in widths and im.width < WIDTHS[-1]:
            widths.append(im.width)
        widths.sort()

        variants: list[dict] = []
        display_w = widths[-1]
        display_h = round(im.height * (display_w / im.width))
        for w in widths:
            sized = resize(im, w)
            webp_path = OUT / f"{slug}-w{w}.webp"
            avif_path = OUT / f"{slug}-w{w}.avif"
            save_webp(sized, webp_path, 78)
            save_avif(sized, avif_path, 48)
            variants.append(
                {
                    "width": sized.width,
                    "height": sized.height,
                    "webp": f"/assets/opt/{webp_path.name}",
                    "avif": f"/assets/opt/{avif_path.name}",
                    "webpBytes": webp_path.stat().st_size,
                    "avifBytes": avif_path.stat().st_size,
                }
            )
            after_total += webp_path.stat().st_size + avif_path.stat().st_size

        thumb_w = min(THUMB, im.width)
        thumb = resize(im, thumb_w)
        thumb_path = OUT / f"{slug}-thumb.webp"
        save_webp(thumb, thumb_path, 72)
        after_total += thumb_path.stat().st_size

        records[f"/assets/{rel}"] = {
            "original": f"/assets/{rel}",
            "originalBytes": original_bytes,
            "width": im.width,
            "height": im.height,
            "displayWidth": display_w,
            "displayHeight": display_h,
            "thumb": f"/assets/opt/{thumb_path.name}",
            "thumbWidth": thumb.width,
            "thumbHeight": thumb.height,
            "variants": variants,
        }
        print(
            f"{rel:56} {original_bytes/1024:7.0f}KB -> "
            f"webp {variants[-1]['webpBytes']/1024:.0f}KB "
            f"avif {variants[-1]['avifBytes']/1024:.0f}KB "
            f"({display_w}w)"
        )

    REPORT.write_text(json.dumps({"before": before_total, "afterDisplay": after_total, "items": records}, indent=2) + "\n")
    write_ts(records)
    print(f"\nbefore originals {before_total/1024/1024:.2f}MB")
    print(f"after opt files  {after_total/1024/1024:.2f}MB")


def write_ts(records: dict[str, dict]) -> None:
    lines = [
        "export type PictureSet = {",
        "  original: string",
        "  width: number",
        "  height: number",
        "  displayWidth: number",
        "  displayHeight: number",
        "  thumb: string",
        "  thumbWidth: number",
        "  thumbHeight: number",
        "  avif: string",
        "  webp: string",
        "  fallback: string",
        "}",
        "",
        "export const PICTURES: Record<string, PictureSet> = {",
    ]
    for key, rec in records.items():
        avif = ", ".join(f"{v['avif']} {v['width']}w" for v in rec["variants"])
        webp = ", ".join(f"{v['webp']} {v['width']}w" for v in rec["variants"])
        fallback = rec["variants"][-1]["webp"]
        lines.append(f"  {json.dumps(key)}: {{")
        lines.append(f"    original: {json.dumps(rec['original'])},")
        lines.append(f"    width: {rec['width']},")
        lines.append(f"    height: {rec['height']},")
        lines.append(f"    displayWidth: {rec['displayWidth']},")
        lines.append(f"    displayHeight: {rec['displayHeight']},")
        lines.append(f"    thumb: {json.dumps(rec['thumb'])},")
        lines.append(f"    thumbWidth: {rec['thumbWidth']},")
        lines.append(f"    thumbHeight: {rec['thumbHeight']},")
        lines.append(f"    avif: {json.dumps(avif)},")
        lines.append(f"    webp: {json.dumps(webp)},")
        lines.append(f"    fallback: {json.dumps(fallback)},")
        lines.append("  },")
    lines.append("}")
    lines.append("")
    lines.append("export function pictureFor(src: string): PictureSet | undefined {")
    lines.append("  return PICTURES[src]")
    lines.append("}")
    lines.append("")
    PICTURES_TS.write_text("\n".join(lines) + "\n")


if __name__ == "__main__":
    main()
