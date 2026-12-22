
import csv
import re
from pathlib import Path
from dbfread import DBF

PROJECT_ROOT = Path(__file__).resolve().parents[2]

DBF_FILE = (
        PROJECT_ROOT / "Data" / "raw" / "Himalayan Database"
        / "HIMDATA" / "peaks.DBF"
)

COORDINATES_FILE = (
        PROJECT_ROOT / "Data" / "processed"
        / "mountain_coordinates.csv"
)

OUTPUT_FILE = (
        PROJECT_ROOT / "Data" / "processed"
        / "mountain_coordinate_matches.csv"
)

UNMATCHED_FILE = (
        PROJECT_ROOT / "Data" / "processed"
        / "mountain_coordinate_unmatched.csv"
)


def normalize_name(name):
    if not name:
        return ""

    return re.sub(r"[^a-z0-9]", "", str(name).lower())


def load_coordinates():
    coordinate_index = {}

    with open(
            COORDINATES_FILE,
            "r",
            encoding="utf-8-sig",
            newline=""
    ) as file:

        for record in csv.DictReader(file):
            key = normalize_name(record["peak_name"])

            if key:
                coordinate_index.setdefault(key, []).append(record)

    return coordinate_index


def match_mountains():
    coordinate_index = load_coordinates()

    matched = []
    unmatched = []

    for peak in DBF(DBF_FILE, load=True, char_decode_errors="ignore"):
        peak_id = str(peak.get("PEAKID") or "").strip()
        peak_name = str(peak.get("PKNAME") or "").strip()
        alternate_name = str(peak.get("PKNAME2") or "").strip()
        height = peak.get("HEIGHTM")

        names_to_check = [
            peak_name,
            alternate_name
        ]

        candidates = []

        for name in names_to_check:
            key = normalize_name(name)

            if key and key in coordinate_index:
                candidates.extend(coordinate_index[key])

        # Remove duplicate candidate records
        unique_candidates = {
            (
                item["peak_name"],
                item["latitude"],
                item["longitude"]
            ): item
            for item in candidates
        }

        candidates = list(unique_candidates.values())

        if not candidates:
            unmatched.append({
                "peak_id": peak_id,
                "peak_name": peak_name,
                "alternate_name": alternate_name,
                "height_m": height
            })
            continue

        for candidate in candidates:
            coordinate_height = candidate.get("height_m")

            try:
                height_difference = abs(
                    float(height) - float(coordinate_height)
                )
            except (TypeError, ValueError):
                height_difference = ""

            matched.append({
                "peak_id": peak_id,
                "database_name": peak_name,
                "alternate_name": alternate_name,
                "database_height_m": height,
                "coordinate_name": candidate["peak_name"],
                "coordinate_height_m": coordinate_height,
                "height_difference_m": height_difference,
                "latitude": candidate["latitude"],
                "longitude": candidate["longitude"],
                "countries": candidate["countries"],
                "regions": candidate["regions"],
                "source_file": candidate["source_file"],
                "review_status": "NAME_MATCH_REVIEW"
            })

    fields_matched = [
        "peak_id",
        "database_name",
        "alternate_name",
        "database_height_m",
        "coordinate_name",
        "coordinate_height_m",
        "height_difference_m",
        "latitude",
        "longitude",
        "countries",
        "regions",
        "source_file",
        "review_status"
    ]

    fields_unmatched = [
        "peak_id",
        "peak_name",
        "alternate_name",
        "height_m"
    ]

    with open(
            OUTPUT_FILE, "w", newline="", encoding="utf-8-sig"
    ) as file:
        writer = csv.DictWriter(file, fieldnames=fields_matched)
        writer.writeheader()
        writer.writerows(matched)

    with open(
            UNMATCHED_FILE, "w", newline="", encoding="utf-8-sig"
    ) as file:
        writer = csv.DictWriter(file, fieldnames=fields_unmatched)
        writer.writeheader()
        writer.writerows(unmatched)

    print("\nMountain matching completed!")
    print(f"Original mountains: {len(matched) + len(unmatched)}")
    print(f"Matched candidate records: {len(matched)}")
    print(f"Unmatched mountains: {len(unmatched)}")
    print(f"Matches saved: {OUTPUT_FILE}")
    print(f"Unmatched saved: {UNMATCHED_FILE}")


if __name__ == "__main__":
    match_mountains()
