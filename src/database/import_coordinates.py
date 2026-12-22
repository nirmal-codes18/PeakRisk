
import csv
import os
import mysql.connector
from pathlib import Path

PROJECT_ROOT = Path(__file__).resolve().parents[2]
CSV_PATH = PROJECT_ROOT / "Data" / "processed" / "mountain_coordinates_accepted.csv"

DB_CONFIG = {
    "host": "127.0.0.1",
    "user": "peakrisk_app",
    "password": os.environ.get("PEAKRISK_DB_PASSWORD"),
    "database": "peakrisk"
}

if not DB_CONFIG["password"]:
    raise RuntimeError("PEAKRISK_DB_PASSWORD environment variable is not set.")

with open(CSV_PATH, newline="", encoding="utf-8-sig") as file:
    records = list(csv.DictReader(file))

peak_ids = [row["peak_id"] for row in records]

if len(peak_ids) != len(set(peak_ids)):
    raise ValueError("Duplicate Peak IDs found. Import cancelled.")

connection = mysql.connector.connect(**DB_CONFIG)
cursor = connection.cursor()

try:
    cursor.execute("""
        SELECT COUNT(*)
        FROM mountains
        WHERE latitude IS NOT NULL OR longitude IS NOT NULL
    """)
    existing = cursor.fetchone()[0]

    print("Accepted CSV records:", len(records))
    print("Mountains already having coordinates:", existing)

    confirmation = input(
        "Type IMPORT to update the 82 accepted mountain coordinates: "
    )

    if confirmation != "IMPORT":
        print("Import cancelled.")
    else:
        update_query = """
            UPDATE mountains
            SET latitude = %s, longitude = %s
            WHERE peak_id = %s
        """

        values = [
            (row["latitude"], row["longitude"], row["peak_id"])
            for row in records
        ]

        cursor.executemany(update_query, values)
        connection.commit()

        print("Rows updated:", cursor.rowcount)

        cursor.execute("""
            SELECT COUNT(*)
            FROM mountains
            WHERE latitude IS NOT NULL
              AND longitude IS NOT NULL
        """)

        print("Mountains with coordinates:", cursor.fetchone()[0])

except Exception:
    connection.rollback()
    raise

finally:
    cursor.close()
    connection.close()
