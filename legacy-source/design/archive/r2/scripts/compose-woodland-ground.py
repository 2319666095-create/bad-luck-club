"""Assemble existing Woodland terrain into exclusive runtime surfaces (Pillow)."""

import json
from pathlib import Path

from PIL import Image, ImageChops

ROOT = Path(__file__).resolve().parents[1]
MAP = ROOT / "public/levels/chapter/woodland.tmj"
OUT = MAP.parent / "woodland-surfaces"
MANIFEST = ROOT / "src/world/woodland-surfaces.json"
TILES = ("Ground", "Path")
PAINT = (
    "Mushroom Pass trail", "Western terrain", "Crossroads style ground",
    "Crossroads landmark floor", "Regional connector surfaces",
)
# These canopy layers still render independently at their original positions.
# Ground that historically painted over a canopy must stay on that side of it.
CANOPIES = ("Regional deep woodland", "Crossroads style canopy")
BACKGROUND = "#46514a"
CHUNK_SIZE = 2048


def tile_layer(layer, atlas, tileset, size):
    result = Image.new("RGBA", size)
    if any(gid >= 0x10000000 for gid in layer["data"]):
        raise ValueError(f"Unsupported flipped tile in {layer['name']}")
    w, h = tileset["tilewidth"], tileset["tileheight"]
    tiles = {}
    for i, gid in enumerate(layer["data"]):
        if not gid:
            continue
        if gid not in tiles:
            row, column = divmod(gid - tileset["firstgid"], tileset["columns"])
            x, y = column * w, row * h
            tiles[gid] = atlas.crop((x, y, x + w, y + h))
        row, column = divmod(i, layer["width"])
        result.paste(tiles[gid], (column * w, row * h))
    return result


def image_layer(layer, size):
    image = Image.open(MAP.parent / layer["image"]).convert("RGBA")
    props = {prop["name"]: prop["value"] for prop in layer.get("properties", [])}
    if "worldWidth" in props:
        image = image.resize((props["worldWidth"], props["worldHeight"]), Image.Resampling.BILINEAR)
    result = Image.new("RGBA", size)
    result.paste(image, (layer.get("offsetx", layer.get("x", 0)), layer.get("offsety", layer.get("y", 0))))
    return result


def chunks(composite, owned, canopies, slot):
    # At a soft ground edge above an existing canopy, the new ground pixel
    # carries the original blend. An opaque pixel here consumes the old
    # backdrop once and avoids drawing the same canopy through that blend twice.
    output = composite.copy()
    needs_backdrop = ImageChops.multiply(owned, canopies)
    if needs_backdrop.getbbox():
        backdrop = Image.new("RGBA", composite.size, BACKGROUND)
        backdrop.alpha_composite(composite)
        output.paste(backdrop, mask=needs_backdrop)
    output.putalpha(ImageChops.multiply(output.getchannel("A"), owned))
    result = []
    for y in range(0, output.height, CHUNK_SIZE):
        for x in range(0, output.width, CHUNK_SIZE):
            chunk = output.crop((x, y, min(x + CHUNK_SIZE, output.width), min(y + CHUNK_SIZE, output.height)))
            bounds = chunk.getchannel("A").getbbox()
            if not bounds:
                continue
            file = f"woodland-surface-{slot}-{x}-{y}"
            chunk.crop(bounds).save(OUT / f"{file}.webp", lossless=True, method=4)
            result.append({"key": file, "x": x + bounds[0], "y": y + bounds[1]})
    return result


def main():
    map_data = json.loads(MAP.read_text())
    size = map_data["width"] * map_data["tilewidth"], map_data["height"] * map_data["tileheight"]
    tileset = map_data["tilesets"][0]
    atlas = Image.open(MAP.parent / tileset["image"]).convert("RGBA")
    layers = {layer["name"]: layer for layer in map_data["layers"]}
    tape = [(name, tile_layer(layers[name], atlas, tileset, size)) for name in TILES]
    tape += [
        (layer["name"], image_layer(layer, size)) for layer in map_data["layers"]
        if layer["visible"] and layer["name"] in (*PAINT, *CANOPIES)
    ]
    assert {name for name, _ in tape} == set((*TILES, *PAINT, *CANOPIES))
    assert tuple(name for name, _ in tape if name in CANOPIES) == CANOPIES

    composite = Image.new("RGBA", size)
    support = Image.new("L", size)
    canopy_support = Image.new("L", size)
    stages = []
    for name, image in tape:
        if name in CANOPIES:
            stages.append((name, composite.copy(), support, canopy_support))
            support = Image.new("L", size)
        composite.alpha_composite(image)
        coverage = image.getchannel("A").point(lambda alpha: 255 if alpha else 0)
        if name in CANOPIES:
            canopy_support = ImageChops.lighter(canopy_support, coverage)
        else:
            support = ImageChops.lighter(support, coverage)
    stages.append((None, composite, support, canopy_support))

    OUT.mkdir(exist_ok=True)
    groups = []
    assigned = Image.new("L", size)
    for slot, (before, image, support, canopy_support) in reversed(list(enumerate(stages))):
        # Ownership is assigned to the last ground stage with authored coverage.
        # Earlier stages have an actual alpha cutout at every transferred pixel.
        owned = ImageChops.subtract(support, assigned)
        assert ImageChops.multiply(owned, assigned).getbbox() is None
        groups.append({"before": before, "chunks": chunks(image, owned, canopy_support, slot)})
        assigned = ImageChops.lighter(assigned, support)

    for name, x, y in (("Crooked Crossroads", 2800, 3010), ("Eastern Woods connector", 3920, 2680)):
        assert assigned.getpixel((x, y)) == 255, f"Missing ground at {name} ({x}, {y})"
    manifest = {"sourceLayers": list(PAINT), "groups": list(reversed(groups))}
    MANIFEST.write_text(json.dumps(manifest, indent=2) + "\n")


if __name__ == "__main__":
    main()
