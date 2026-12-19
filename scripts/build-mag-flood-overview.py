"""Build the national overview from the MAG 2024 public WMS tiles."""

from concurrent.futures import ThreadPoolExecutor
from io import BytesIO
from math import atan, degrees, pi, sinh
from pathlib import Path
from urllib.parse import urlencode
from urllib.request import urlopen

from PIL import Image


WMS = "https://agroprotege.agricultura.gob.ec/wp-json/agroprotege/v1/wms"
ZOOM = 7
SIZE = 256
WEST_TILE, EAST_TILE = 35, 37
NORTH_TILE, SOUTH_TILE = 63, 65
WEB_MERCATOR_EDGE = 20037508.342789244


def fetch_tile(tile):
    x, y = tile
    span = 2 * WEB_MERCATOR_EDGE / 2**ZOOM
    bbox = (
        -WEB_MERCATOR_EDGE + x * span,
        WEB_MERCATOR_EDGE - (y + 1) * span,
        -WEB_MERCATOR_EDGE + (x + 1) * span,
        WEB_MERCATOR_EDGE - y * span,
    )
    params = urlencode({
        "capa": "inundacion", "layers": "inundacion", "service": "WMS",
        "request": "GetMap", "version": "1.3.0", "styles": "", "format": "image/png",
        "transparent": "true", "width": SIZE, "height": SIZE, "crs": "EPSG:3857",
        "bbox": ",".join(map(str, bbox)),
    })
    for attempt in range(3):
        try:
            with urlopen(f"{WMS}?{params}", timeout=16) as response:
                image = Image.open(BytesIO(response.read(1024 * 1024))).convert("RGBA")
                if image.size != (SIZE, SIZE):
                    raise ValueError("Unexpected WMS image size")
                return tile, image
        except (OSError, ValueError):
            if attempt == 2:
                raise


def latitude(row):
    return degrees(atan(sinh(pi * (1 - 2 * row / 2**ZOOM))))


def longitude(column):
    return column * 360 / 2**ZOOM - 180


def main():
    tiles = [(x, y) for y in range(NORTH_TILE, SOUTH_TILE + 1) for x in range(WEST_TILE, EAST_TILE + 1)]
    overview = Image.new("RGBA", ((EAST_TILE - WEST_TILE + 1) * SIZE, (SOUTH_TILE - NORTH_TILE + 1) * SIZE))
    with ThreadPoolExecutor(max_workers=3) as pool:
        for (x, y), image in pool.map(fetch_tile, tiles):
            overview.paste(image, ((x - WEST_TILE) * SIZE, (y - NORTH_TILE) * SIZE))
    if not overview.getchannel("A").getbbox():
        raise ValueError("The official WMS did not return visible polygons")
    destination = Path(__file__).resolve().parents[1] / "public" / "maps" / "mag-susceptibilidad-2024.png"
    destination.parent.mkdir(parents=True, exist_ok=True)
    overview.quantize(colors=96, method=Image.Quantize.FASTOCTREE).save(destination, optimize=True)
    print("Bounds:", (latitude(SOUTH_TILE + 1), longitude(WEST_TILE)), (latitude(NORTH_TILE), longitude(EAST_TILE + 1)))
    print("Saved", destination)


if __name__ == "__main__":
    main()
