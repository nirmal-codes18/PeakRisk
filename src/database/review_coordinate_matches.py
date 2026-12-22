
import csv
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]

INPUT = ROOT / "Data" / "processed" / "mountain_coordinate_matches.csv"
OUTPUT = ROOT / "Data" / "processed" / "mountain_coordinate_review.csv"
ACCEPTED_OUTPUT = ROOT / "Data" / "processed" / "mountain_coordinates_accepted.csv"
REJECTED_OUTPUT = ROOT / "Data" / "processed" / "mountain_coordinates_rejected.csv"


# Manually reviewed decisions.
# Do not add other mountains until their locations are verified.
MANUAL_DECISIONS = {
    ("KGUR", "kang-guru.geojson"): "ACCEPTED",
    ("KGUR", "kangguru.geojson"): "REJECTED",

    ("ANN3", "annapurna-iii.geojson"): "ACCEPTED",
    ("ANN4", "annapurna-iv.geojson"): "ACCEPTED",
    ("ANNS", "annapurna-south.geojson"): "ACCEPTED",
    ("BOBA", "bobaye.geojson"): "ACCEPTED",
    ("CHAM", "chamlang.geojson"): "ACCEPTED",
    ("CHOP", "cho-polu.geojson"): "ACCEPTED",
    ("CHUG", "chukyima-go.geojson"): "ACCEPTED",
    ("CTSE", "changtse.geojson"): "ACCEPTED",
    ("CHAN", "changla.geojson"): "REJECTED",
    ("DHA2", "dhaulagiri-ii.geojson"): "ACCEPTED",
}

def normalize(name):
    return re.sub(r"[^a-z0-9]", "", (name or "").lower())


def write_csv(path, rows, fields):
    with open(path, "w", encoding="utf-8-sig", newline="") as file:
        writer = csv.DictWriter(file, fieldnames=fields)
        writer.writeheader()
        writer.writerows(rows)


def review_matches():
    with open(INPUT, encoding="utf-8-sig", newline="") as file:
        rows = list(csv.DictReader(file))

    accepted = []
    rejected = []

    for row in rows:
        try:
            difference = float(row["height_difference_m"])
        except (ValueError, TypeError):
            difference = None

        coordinate_name = normalize(row["coordinate_name"])
        database_name = normalize(row["database_name"])

        alternate_names = [
            normalize(name.strip())
            for name in (row.get("alternate_name") or "").split(",")
            if name.strip()
        ]

        if coordinate_name == database_name:
            name_match = "PRIMARY_NAME"
        elif coordinate_name in alternate_names:
            name_match = "ALTERNATE_NAME"
        else:
            name_match = "NAME_VARIANT"

        if difference is None:
            status = "MANUAL_REVIEW_MISSING_ELEVATION"
        elif difference > 25:
            status = "MANUAL_REVIEW_ELEVATION"
        elif difference <= 5 and name_match == "PRIMARY_NAME":
            status = "STRONG_CANDIDATE_VERIFY_LOCATION"
        elif difference <= 5:
            status = "NAME_VARIANT_VERIFY_LOCATION"
        else:
            status = "REVIEW_ELEVATION_AND_LOCATION"

        decision_key = (
            row["peak_id"],
            row["source_file"].lower()
        )

        decision = MANUAL_DECISIONS.get(
            decision_key, "PENDING_VERIFICATION"
        )

        row["name_match_type"] = name_match
        row["review_status"] = status
        row["manual_decision"] = decision

        if decision == "ACCEPTED":
            accepted.append(row)
        elif decision == "REJECTED":
            rejected.append(row)

    # Check that no Peak ID has multiple accepted coordinates.
    accepted_ids = [row["peak_id"] for row in accepted]

    if len(accepted_ids) != len(set(accepted_ids)):
        raise ValueError(
            "Duplicate accepted Peak IDs found. Review the manual decisions."
        )

    fields = list(rows[0].keys()) if rows else []

    write_csv(OUTPUT, rows, fields)
    write_csv(ACCEPTED_OUTPUT, accepted, fields)
    write_csv(REJECTED_OUTPUT, rejected, fields)

    print("\nCoordinate review completed!")
    print(f"Total candidate records: {len(rows)}")
    print(f"Accepted records: {len(accepted)}")
    print(f"Rejected records: {len(rejected)}")
    print(f"Pending verification: {len(rows) - len(accepted) - len(rejected)}")

    print(f"\nReview file: {OUTPUT}")
    print(f"Accepted file: {ACCEPTED_OUTPUT}")
    print(f"Rejected file: {REJECTED_OUTPUT}")
    print("\nNo MySQL records were modified.")


if __name__ == "__main__":
    review_matches()
