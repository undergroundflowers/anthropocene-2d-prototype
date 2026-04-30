#!/usr/bin/env python3
"""
Build a curated catalogue for the v3 (2D + real-products) prototype.

Reads scraped_catalogue/ + scraper/state.sqlite (one level above this repo on
disk), picks a balanced subset of products across brand x slot, resizes their
images, and writes:

  - public/catalogue/<brand>/<product_id>/img_<n>.jpg     (resized JPEGs)
  - src/data/catalogue.json                                (metadata array)

Slot mapping is keyword-based on category + subcategory + name. The script
prints a summary per slot at the end.

Run with `python3 scripts/build_catalogue.py` from the repo root.
"""
from __future__ import annotations
import base64
import json
import os
import shutil
import sqlite3
import sys
from pathlib import Path
from typing import Dict, List, Optional
from PIL import Image

REPO_ROOT = Path(__file__).resolve().parent.parent
ANTHRO_ROOT = REPO_ROOT.parent  # /Users/.../ANTHROPOCENE
SCRAPER_DB = ANTHRO_ROOT / "scraper" / "state.sqlite"
SCRAPED_ROOT = ANTHRO_ROOT / "scraped_catalogue"

OUT_IMG_ROOT = REPO_ROOT / "public" / "catalogue"
OUT_JSON = REPO_ROOT / "src" / "data" / "catalogue.json"

# resize target: longest side. Keeps file small enough for github pages.
MAX_SIDE = 720
JPEG_Q = 78
# how many images per product to copy (img_01..img_N). We keep up to 4.
MAX_IMGS_PER_PRODUCT = 4

# How many products per slot to keep. Balanced across brands/categories.
PER_SLOT_TARGET = {
    "outerwear": 12,
    "top": 16,
    "bottom": 16,
    "shoes": 14,
    "bag": 8,
    "accessory": 12,
}


def slot_for(brand: str, category: str, subcategory: str, name: str) -> Optional[str]:
    """Map a product to one of our slots; return None to skip (e.g. swimwear)."""
    text = " ".join([
        (category or "").lower(),
        (subcategory or "").lower(),
        (name or "").lower(),
    ])
    if any(k in text for k in ("bikini", "swim", "shorts swim", "trunk")):
        return None
    # Order matters: jeans/denim must come before "boot" (bootcut jeans) and
    # before "mac" (D-Macs jeans); skirts before "top" (top skirt = silly).
    if any(k in text for k in (
        "jean", "denim", "jort", "skirt", "trouser", "pant ", "pants",
        "joggers", "jogg ", "joggjean", "bottom", "gonne", "minigonna",
    )):
        return "bottom"
    if any(k in text for k in ("hood", "jacket", "coat", "blouson", "felp", "puffer", "gilet", "lettermen", "letterman")) and "tee" not in text and "ls" not in text:
        return "outerwear"
    # rock-revival vests are studded waistcoats — treat as outerwear
    # but only when the actual *name* says vest (the category sometimes
    # bundles "tees vests" which means tank tees, not waistcoats).
    if " vest" in (name or "").lower() and "tank" not in text:
        return "outerwear"
    if any(k in text for k in (
        "scarve", "scarf", "wallet", "belt", "jewell", "earring", "necklace",
        "ring", "bracelet", "sock", "calzin", "hat", "cap", "sunglass",
        "stickers", "portachiavi", "cappello", "gadget",
    )):
        return "accessory"
    if any(k in text for k in ("sneak", "loafer", "derby", "oxford", "shoe", "scarpe", "trainer", "decollet", "decolté")):
        return "shoes"
    if "boot" in text:
        return "shoes"
    if any(k in text for k in ("bag", "borse", "borsa", "tote", "hobo", "clutch", "handbag")):
        return "bag"
    if any(k in text for k in (
        "tee", "tshirt", "t-shirt", "shirt", "polo", "sweat", "knit",
        "blouse", "tank", "camisole", "abito", "abiti", "abbigl", " top",
        "corset",
    )):
        return "top"
    return None


def safe_slug(s: str) -> str:
    return "".join(c if c.isalnum() or c in "-_" else "-" for c in s.lower()).strip("-")


def resize_jpeg(src: Path, dst: Path) -> None:
    """Resize src image (longest side <= MAX_SIDE) and save as JPEG."""
    dst.parent.mkdir(parents=True, exist_ok=True)
    with Image.open(src) as im:
        im = im.convert("RGB")
        w, h = im.size
        scale = min(MAX_SIDE / max(w, h), 1.0)
        if scale < 1.0:
            im = im.resize((int(w * scale), int(h * scale)), Image.LANCZOS)
        im.save(dst, "JPEG", quality=JPEG_Q, optimize=True, progressive=True)


def main() -> int:
    if not SCRAPER_DB.exists():
        print(f"!! sqlite not found at {SCRAPER_DB}", file=sys.stderr)
        return 1
    if not SCRAPED_ROOT.exists():
        print(f"!! scraped_catalogue not found at {SCRAPED_ROOT}", file=sys.stderr)
        return 1

    # nuke previous catalogue output so repeated runs are deterministic
    if OUT_IMG_ROOT.exists():
        shutil.rmtree(OUT_IMG_ROOT)
    OUT_IMG_ROOT.mkdir(parents=True, exist_ok=True)

    conn = sqlite3.connect(SCRAPER_DB)
    rows = conn.execute(
        "SELECT brand, product_id, data_json, scraped_at FROM products"
    ).fetchall()

    # Bucket products by slot, with brand-balanced ordering.
    by_slot: Dict[str, List[dict]] = {k: [] for k in PER_SLOT_TARGET}
    skipped = 0
    for brand, product_id, data_json, scraped_at in rows:
        try:
            d = json.loads(data_json)
        except Exception:
            skipped += 1
            continue
        slot = slot_for(brand, d.get("category", ""), d.get("subcategory", ""), d.get("name", ""))
        if not slot:
            skipped += 1
            continue
        # decode the b64 description if present (some entries store it that way)
        desc = d.get("description", "") or ""
        try:
            decoded = base64.b64decode(desc).decode("utf-8")
            if all(0x20 <= ord(c) <= 0x7e or c in "\n\r\t" for c in decoded[:64]):
                desc = decoded
        except Exception:
            pass
        # only keep products that have at least one local image
        local_imgs = [SCRAPED_ROOT / p for p in (d.get("image_paths") or [])]
        local_imgs = [p for p in local_imgs if p.exists()]
        if not local_imgs:
            skipped += 1
            continue
        by_slot[slot].append({
            "brand": brand,
            "product_id": product_id,
            "name": d.get("name", "").strip(),
            "price": d.get("price"),
            "currency": d.get("currency", "EUR"),
            "mrp": d.get("mrp"),
            "colors": d.get("colors") or [],
            "sizes": d.get("sizes") or [],
            "material": d.get("material", ""),
            "url": d.get("product_url", ""),
            "subcategory": d.get("subcategory", ""),
            "category": d.get("category", ""),
            "description": desc[:240],
            "scraped_at": scraped_at,
            "_local_imgs": local_imgs,
        })

    # Round-robin across brand within each slot for balance.
    def round_robin_pick(items: List[dict], n: int) -> List[dict]:
        groups: Dict[str, List[dict]] = {}
        for it in items:
            groups.setdefault(it["brand"], []).append(it)
        # sort each brand's bucket by price desc as a proxy for "feature item"
        for k in groups:
            groups[k].sort(key=lambda x: (x.get("price") or 0), reverse=True)
        out: List[dict] = []
        order = sorted(groups.keys())
        i = 0
        while len(out) < n and order:
            brand = order[i % len(order)]
            if groups[brand]:
                out.append(groups[brand].pop(0))
            else:
                order.remove(brand)
                continue
            i += 1
        return out

    catalogue: List[dict] = []
    for slot, target in PER_SLOT_TARGET.items():
        picks = round_robin_pick(by_slot[slot], target)
        for p in picks:
            local_imgs = p.pop("_local_imgs")[:MAX_IMGS_PER_PRODUCT]
            slug = safe_slug(p["product_id"])
            brand_slug = safe_slug(p["brand"])
            out_imgs: List[str] = []
            for idx, src in enumerate(local_imgs, 1):
                dst = OUT_IMG_ROOT / brand_slug / slug / f"img_{idx:02d}.jpg"
                try:
                    resize_jpeg(src, dst)
                except Exception as e:
                    print(f"  resize failed {src}: {e}", file=sys.stderr)
                    continue
                # public-relative path used by the React app
                out_imgs.append(f"catalogue/{brand_slug}/{slug}/img_{idx:02d}.jpg")
            if not out_imgs:
                continue
            p["slot"] = slot
            p["images"] = out_imgs
            p["slug"] = f"{brand_slug}/{slug}"
            catalogue.append(p)

    # Write JSON. Keep it human-diffable — sort by slot then brand.
    catalogue.sort(key=lambda x: (x["slot"], x["brand"], x["name"]))
    OUT_JSON.parent.mkdir(parents=True, exist_ok=True)
    OUT_JSON.write_text(json.dumps(catalogue, indent=2, ensure_ascii=False))

    # Summary
    by_slot_count: Dict[str, int] = {}
    for p in catalogue:
        by_slot_count[p["slot"]] = by_slot_count.get(p["slot"], 0) + 1
    print(f"catalogue: {len(catalogue)} products")
    for s, c in sorted(by_slot_count.items()):
        print(f"  {s:10s} {c:3d}")
    print(f"  (skipped {skipped})")
    print(f"  json -> {OUT_JSON}")
    print(f"  imgs -> {OUT_IMG_ROOT}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
