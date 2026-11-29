
import ast
import json
import time
from pathlib import Path
from io import BytesIO

import requests
from PIL import Image, ImageOps

OUTPUT = Path("frontend/assets/products")
OUTPUT.mkdir(parents=True, exist_ok=True)

# Read the existing catalog without executing the seeding script
tree = ast.parse(Path("scripts/seed_products.py").read_text())

catalog = next(
    ast.literal_eval(node.value)
    for node in tree.body
    if isinstance(node, ast.Assign)
    and any(
        isinstance(target, ast.Name) and target.id == "catalog"
        for target in node.targets
    )
)

API = "https://commons.wikimedia.org/w/api.php"

session = requests.Session()
session.headers.update({
    "User-Agent": (
        "CloudCartEducationalProject/1.0 "
        "(https://github.com/VENKATASUBBARAO13/"
        "AWS-Serverless-Ecommerce-Project)"
    )
})

manifest_path = OUTPUT / "image-sources.json"

manifest = (
    json.loads(manifest_path.read_text())
    if manifest_path.exists()
    else {}
)

def search_image(name):
    response = session.get(
        API,
        params={
            "action": "query",
            "generator": "search",
            "gsrsearch": f'intitle:"{name}"',
            "gsrnamespace": 6,
            "gsrlimit": 20,
            "prop": "imageinfo",
            "iiprop": "url|mime|extmetadata",
            "iiurlwidth": 800,
            "format": "json"
        },
        timeout=30
    )

    response.raise_for_status()

    pages = response.json().get("query", {}).get("pages", {})

    for page in sorted(
        pages.values(),
        key=lambda p: p.get("index", 999)
    ):
        info = page.get("imageinfo", [{}])[0]
        metadata = info.get("extmetadata", {})

        license_name = metadata.get(
            "LicenseShortName", {}
        ).get("value", "")

        if license_name not in {
            "CC BY 4.0",
            "CC BY-SA 4.0",
            "CC BY 3.0",
            "CC BY-SA 3.0",
            "CC0",
            "Public domain"
        }:
            continue

        if info.get("mime") not in {
            "image/jpeg", "image/png", "image/webp"
        }:
            continue

        # Require a manual review before using a candidate.
        return {
            "url": info.get("thumburl", info.get("url")),
            "source": info.get("descriptionurl"),
            "title": page.get("title"),
            "license": license_name,
            "author": metadata.get("Artist", {}).get("value", ""),
            "approved": False
        }

    return None

for category, products in catalog.items():
    for name, brand, price, original_price, slug in products:

        filename = f"{slug}.webp"
        destination = OUTPUT / filename

        if destination.exists():
            print(f"Already exists: {name}")
            continue

        try:
            candidate = manifest.get(filename)

            if not candidate or not candidate.get("approved", False):
                candidate = search_image(name)
                if not candidate:
                    print(f"No suitable candidate: {name}")
                    continue

                manifest[filename] = candidate
                print(f"Candidate found: {name}")

            if candidate.get("approved") is True:
                response = session.get(
                    candidate["url"], timeout=30
                )
                response.raise_for_status()

                image = Image.open(
                    BytesIO(response.content)
                )
                image = ImageOps.exif_transpose(image)
                image.thumbnail((800, 800))

                image.save(
                    destination,
                    "WEBP",
                    quality=85
                )

                print(f"Downloaded: {name}")

            else:
                print(f"Awaiting image review: {name}")

        except Exception as error:
            print(f"Failed: {name}: {error}")

        finally:
            manifest_path.write_text(
                json.dumps(manifest, indent=2),
                encoding="utf-8"
            )
            time.sleep(2)

print("\nImage collection completed.")
print(f"Candidates: {len(manifest)}")
print(f"Downloaded: {len(list(OUTPUT.glob('*.webp')))}")
