
import json
import csv
from pathlib import Path

PROJECT_ROOT = Path(__file__).resolve().parents[2]

SOURCE_FOLDER = PROJECT_ROOT / "Data" / "raw" / "OpenPeaks" / "asia"
OUTPUT_FOLDER = PROJECT_ROOT / "Data" / "processed"
OUTPUT_FILE = OUTPUT_FOLDER / "mountain_coordinates.csv"


def extract_coordinates():
    records = []
    skipped = 0

    for file_path in SOURCE_FOLDER.rglob("*.geojson"):
        if file_path.name == "_index.geojson":
            continue

        try:
            with open(file_path, "r", encoding="utf-8") as file:
                geo_data = json.load(file)

            properties = geo_data.get("properties") or {}
            geometry = geo_data.get("geometry") or {}

            coordinates = geometry.get("coordinates") or []

            longitude = properties.get("longitude")
            latitude = properties.get("latitude")

            if latitude is None or longitude is None:
                if len(coordinates) >= 2:
                    longitude = coordinates[0]
                    latitude = coordinates[1]

            name = properties.get("name")
            elevation = properties.get("meters")
            countries = properties.get("countries") or []
            regions = properties.get("regions") or []

            if not name or latitude is None or longitude is None:
                skipped += 1
                continue

            records.append({
                "peak_name": name,
                "latitude": latitude,
                "longitude": longitude,
                "height_m": elevation,
                "countries": ", ".join(countries),
                "regions": ", ".join(regions),
                "source_file": file_path.name
            })

        except (json.JSONDecodeError, OSError, TypeError, ValueError) as error:
            print(f"Skipped {file_path.name}: {error}")
            skipped += 1

    OUTPUT_FOLDER.mkdir(parents=True, exist_ok=True)

    fieldnames = [
        "peak_name",
        "latitude",
        "longitude",
        "height_m",
        "countries",
        "regions",
        "source_file"
    ]

    with open(OUTPUT_FILE, "w", newline="", encoding="utf-8-sig") as file:
        writer = csv.DictWriter(file, fieldnames=fieldnames)
        writer.writeheader()
        writer.writerows(records)

    print("\nCoordinate extraction completed!")
    print(f"Records extracted: {len(records)}")
    print(f"Files skipped: {skipped}")
    print(f"CSV saved at: {OUTPUT_FILE}")


if __name__ == "__main__":
    extract_coordinates()
