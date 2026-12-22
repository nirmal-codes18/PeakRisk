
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
    ("DORJ", "dorje-lhakpa.geojson"): "ACCEPTED",
    ("DROM", "drohmo.geojson"): "ACCEPTED",
    ("GURJ", "gurja-himal.geojson"): "ACCEPTED",
    ("HIML", "himlung-himal.geojson"): "ACCEPTED",
    ("KANG", "kangchenjunga.geojson"): "ACCEPTED",
    ("KTEG", "kangtega.geojson"): "ACCEPTED",
    ("LAMJ", "lamjung-himal.geojson"): "ACCEPTED",
    ("LANG", "langtang-lirung.geojson"): "ACCEPTED",
    ("GIMM", "gimmigela-chuli.geojson"): "ACCEPTED",
    ("JANU", "jannu.geojson"): "REJECTED",
    ("LANR", "langtang-ri.geojson"): "ACCEPTED",
    ("LHOT", "lhotse.geojson"): "ACCEPTED",
    ("LOBE", "lobuche-east.geojson"): "ACCEPTED",
    ("NEMJ", "nemjung.geojson"): "ACCEPTED",
    ("NILN", "nilgiri-north.geojson"): "ACCEPTED",
    ("NUMB", "numbur.geojson"): "ACCEPTED",
    ("NUPT", "nuptse.geojson"): "ACCEPTED",
    ("OHMI", "ohmi-kangri.geojson"): "ACCEPTED",
    ("PETH", "pethangtse.geojson"): "ACCEPTED",
    ("PUTH", "putha-hiunchuli.geojson"): "ACCEPTED",
    ("RATH", "rathong.geojson"): "ACCEPTED",
    ("SAIP", "saipal.geojson"): "REJECTED",
    ("KIRA", "kirat-chuli.geojson"): "ACCEPTED",
    ("THAM", "thamserku.geojson"): "ACCEPTED",
    ("LING", "lingtren.geojson"): "ACCEPTED",
    ("SING", "singu-chuli.geojson"): "REJECTED",
    ("RATC", "ratna-chuli.geojson"): "ACCEPTED",
    ("CHEK", "chekigo.geojson"): "ACCEPTED",
    ("TASH", "tashi-kang.geojson"): "ACCEPTED",
    ("TENR", "tengi-ragi-tau.geojson"): "ACCEPTED",
    ("KYAS", "kyashar.geojson"): "ACCEPTED",
    ("KHUM", "khumbutse.geojson"): "ACCEPTED",
    ("JANK", "janak-chuli.geojson"): "ACCEPTED",
    ("TKRG", "takargo.geojson"): "ACCEPTED",
    ("YAKA", "yakawa-kang.geojson"): "ACCEPTED",
    ("PHAR", "pharilapcha.geojson"): "ACCEPTED",
    ("LUNR", "lunag-ri.geojson"): "ACCEPTED",
    ("AMAD", "ama-dablam.geojson"): "ACCEPTED",
    ("BARU", "baruntse.geojson"): "ACCEPTED",
    ("CHOY", "cho-oyu.geojson"): "ACCEPTED",
    ("CHOL", "cholatse.geojson"): "ACCEPTED",
    ("DRAN", "drangnag-ri.geojson"): "ACCEPTED",
    ("GYAC", "gyachung-kang.geojson"): "ACCEPTED",
    ("HIUP", "hiunchuli.geojson"): "ACCEPTED",
    ("IMJA", "island-peak.geojson"): "ACCEPTED",
    ("KANB", "kangbachen.geojson"): "ACCEPTED",
    ("KARY", "karyolung.geojson"): "ACCEPTED",
    ("KHAT", "khatang.geojson"): "ACCEPTED",
    ("LSHR", "lhotse-shar.geojson"): "ACCEPTED",
    ("MAKA", "makalu.geojson"): "ACCEPTED",
    ("MANA", "manaslu.geojson"): "ACCEPTED",
    ("PUMO", "pumori.geojson"): "ACCEPTED",
    ("THAR", "tharpu-chuli.geojson"): "ACCEPTED",
    ("SARI", "saribung.geojson"): "ACCEPTED",
    ("PK41", "peak-41.geojson"): "ACCEPTED",
    ("SAIP", "saipal-7031.geojson"): "REJECTED",
    ("SATO", "sat-peak.geojson"): "REJECTED",
    ("CHUL", "chulu-east-6584.geojson"): "PENDING_VERIFICATION",
    ("GAN4", "pabil.geojson"): "PENDING_VERIFICATION",
    ("GANG", "gangapurna.geojson"): "PENDING_VERIFICATION",
    ("GYAJ", "gyaji-kang.geojson"): "PENDING_VERIFICATION",
    ("NAYA", "naya-kanga.geojson"): "PENDING_VERIFICATION",
    ("KWAN", "kwangde.geojson"): "PENDING_VERIFICATION",
    ("MACH", "machhapuchhare.geojson"): "PENDING_VERIFICATION",
    ("MAK2", "kangchungtse.geojson"): "PENDING_VERIFICATION",
    ("MERA", "mera-peak.geojson"): "PENDING_VERIFICATION",
    ("NAMP", "nampa.geojson"): "PENDING_VERIFICATION",
    ("PANG", "pangbuk-ri.geojson"): "PENDING_VERIFICATION",
    ("RAMD", "ramdung.geojson"): "PENDING_VERIFICATION",
    ("SHAR", "shar-tse.geojson"): "PENDING_VERIFICATION",
    ("LHOM", "lhotse-middle.geojson"): "PENDING_VERIFICATION",
    ("NAUL", "naulekh.geojson"): "PENDING_VERIFICATION",
    ("KYAZ", "kyajo-ri.geojson"): "PENDING_VERIFICATION",
    ("KGRI", "khangri-shar.geojson"): "PENDING_VERIFICATION",
    ("PLNG", "palung-ri.geojson"): "PENDING_VERIFICATION",
    ("PANB", "panbari.geojson"): "PENDING_VERIFICATION",
    ("CHIV", "chhiv-himal.geojson"): "PENDING_VERIFICATION",
    ("CHMR", "chamar.geojson"): "PENDING_VERIFICATION",
    ("GAN4", "pabil.geojson"): "ACCEPTED",
    ("GANG", "gangapurna.geojson"): "ACCEPTED",
    ("NAYA", "naya-kanga.geojson"): "ACCEPTED",
    ("MAK2", "kangchungtse.geojson"): "ACCEPTED",
    ("MERA", "mera-peak.geojson"): "ACCEPTED",
    ("RAMD", "ramdung.geojson"): "ACCEPTED",
    ("KYAZ", "kyajo-ri.geojson"): "ACCEPTED",
    ("KGRI", "khangri-shar.geojson"): "ACCEPTED",
    ("PLNG", "palung-ri.geojson"): "ACCEPTED",
    ("PANB", "panbari.geojson"): "ACCEPTED",
    ("CHIV", "chhiv-himal.geojson"): "ACCEPTED",
    ("CHMR", "chamar.geojson"): "ACCEPTED",
    ("SAIP", "saipal.geojson"): "REJECTED",
    ("CHUL", "chulu-east-6584.geojson"): "ACCEPTED",
    ("GYAJ", "gyaji-kang.geojson"): "ACCEPTED",
    ("KWAN", "kwangde.geojson"): "ACCEPTED",
    ("MACH", "machhapuchhare.geojson"): "ACCEPTED",
    ("NAMP", "nampa.geojson"): "REJECTED",
    ("PANG", "pangbuk-ri.geojson"): "ACCEPTED",
    ("SHAR", "shar-tse.geojson"): "ACCEPTED",
    ("NAUL", "naulekh.geojson"): "ACCEPTED",
    ("LHOM", "lhotse-middle.geojson"): "ACCEPTED",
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
