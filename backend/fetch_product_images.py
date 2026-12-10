
import csv
import json
import re
import time
import ssl
import certifi
import urllib.parse
import urllib.request
import urllib.error

INPUT = "MedEase_300_demo_products.csv"
OUTPUT = "MedEase_first50_with_images.csv"
CREDITS = "MedEase_first50_image_credits.csv"

API = "https://api.openverse.org/v1/images/"

HEADERS = {
    "User-Agent": "MedEaseDemo/1.0"
}

SSL_CONTEXT = ssl.create_default_context(
    cafile=certifi.where()
)


def search_image(product_title):
    params = {
        "q": product_title,
        "license": "cc0,pdm,by,by-sa",
        "page_size": 20
    }

    url = API + "?" + urllib.parse.urlencode(params)

    for attempt in range(3):
        request = urllib.request.Request(
            url, headers=HEADERS
        )

        try:
            with urllib.request.urlopen(
                request,
                timeout=30,
                context=SSL_CONTEXT
            ) as response:
                data = json.loads(
                    response.read().decode("utf-8")
                )

            for item in data.get("results", []):
                image_url = item.get("url", "")
                filetype = (item.get("filetype") or "").lower()

                if not image_url.startswith("https://"):
                    continue

                if filetype not in ("jpg", "jpeg", "png", "webp"):
                    continue

                return {
                    "url": image_url,
                    "title": item.get("title", ""),
                    "creator": item.get("creator", ""),
                    "license": item.get("license", ""),
                    "license_version": item.get("license_version", ""),
                    "license_url": item.get("license_url", ""),
                    "source": item.get("foreign_landing_url", "")
                }

            return None

        except urllib.error.HTTPError as error:
            if error.code == 429:
                wait = 60 * (attempt + 1)
                print(f"Rate limited. Waiting {wait} seconds...")
                time.sleep(wait)
            else:
                print("API error:", error)
                return None

        except Exception as error:
            print("Error:", error)
            return None

    return None


with open(INPUT, "r", newline="", encoding="utf-8-sig") as file:
    reader = csv.DictReader(file)
    fields = list(reader.fieldnames)
    rows = list(reader)

if "imageUrl" not in fields:
    raise ValueError("imageUrl column missing")

successful_rows = []
credits = []

total = min(50, len(rows))

print("Searching first", total, "products...\n")

for index, row in enumerate(rows[:50], 1):
    title = row.get("title", "").strip()

    print(f"{index}/{total}: {title}")

    result = search_image(title)

    if result:
        row["imageUrl"] = result["url"]
        successful_rows.append(row)

        credits.append({
            "product": title,
            **result
        })

        print("Image found and accepted.")
    else:
        print("No image. Product excluded.")

    time.sleep(8)


with open(OUTPUT, "w", newline="", encoding="utf-8-sig") as file:
    writer = csv.DictWriter(file, fieldnames=fields)
    writer.writeheader()
    writer.writerows(successful_rows)

credit_columns = [
    "product", "url", "title", "creator",
    "license", "license_version", "license_url", "source"
]

with open(CREDITS, "w", newline="", encoding="utf-8-sig") as file:
    writer = csv.DictWriter(file, fieldnames=credit_columns)
    writer.writeheader()
    writer.writerows(credits)

print("\nCompleted!")
print("Products with images:", len(successful_rows))
print("Products excluded:", total - len(successful_rows))
print("Output:", OUTPUT)
print("Credits:", CREDITS)
print("Original CSV unchanged.")
