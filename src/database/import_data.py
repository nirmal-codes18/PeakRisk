
import pandas as pd
import mysql.connector
from dbfread import DBF
from pathlib import Path
from getpass import getpass

# Project paths
PROJECT_ROOT = Path(__file__).resolve().parents[2]

DATA_PATH = (
    PROJECT_ROOT
    / "Data"
    / "raw"
    / "Himalayan Database"
    / "HIMDATA"
    / "peaks.DBF"
)

# Read Himalayan peaks data
print("Reading Himalayan Database...")

peaks = pd.DataFrame(iter(DBF(DATA_PATH, load=True)))

print("Records loaded:", len(peaks))

# Connect to MySQL
password = getpass("Enter PeakRisk database password: ")

connection = mysql.connector.connect(
    host="127.0.0.1",
    port=3306,
    user="peakrisk_app",
    password=password,
    database="peakrisk"
)

cursor = connection.cursor()

# Map source fields to MySQL columns
columns = [
    "PEAKID", "PKNAME", "PKNAME2", "LOCATION",
    "HEIGHTM", "HEIGHTF", "HIMAL", "REGION",
    "OPEN", "UNLISTED", "TREKKING", "TREKYEAR",
    "RESTRICT", "PHOST", "PSTATUS"
]

mysql_columns = [
    "peak_id", "peak_name", "peak_name_2", "location",
    "height_m", "height_ft", "himal", "region",
    "open_status", "unlisted", "trekking", "trek_year",
    "restrict_status", "phost", "peak_status"
]

insert_query = """
INSERT INTO mountains (
    peak_id, peak_name, peak_name_2, location,
    height_m, height_ft, himal, region,
    open_status, unlisted, trekking, trek_year,
    restrict_status, phost, peak_status
)
VALUES (
    %s, %s, %s, %s, %s,
    %s, %s, %s, %s, %s,
    %s, %s, %s, %s, %s
)
ON DUPLICATE KEY UPDATE
    peak_name = VALUES(peak_name),
    peak_name_2 = VALUES(peak_name_2),
    location = VALUES(location),
    height_m = VALUES(height_m),
    height_ft = VALUES(height_ft),
    himal = VALUES(himal),
    region = VALUES(region),
    open_status = VALUES(open_status),
    unlisted = VALUES(unlisted),
    trekking = VALUES(trekking),
    trek_year = VALUES(trek_year),
    restrict_status = VALUES(restrict_status),
    phost = VALUES(phost),
    peak_status = VALUES(peak_status)
"""
numeric_columns = [
    "HEIGHTM",
    "HEIGHTF",
    "HIMAL",
    "REGION",
    "TREKYEAR",
    "PSTATUS"
]

def clean_value(column, value):

    if pd.isna(value):
        return None

    if isinstance(value, str) and value.strip() == "":
        return None

    if column in numeric_columns:
        try:
            return int(value)
        except (ValueError, TypeError):
            raise ValueError(
                f"Invalid numeric value in column '{column}': {value!r}"
            )

    return value

records = [
    tuple(
        clean_value(column, value)
        for column, value in zip(columns, row)
    )
    for row in peaks[columns].itertuples(index=False, name=None)
]

try:
    cursor.executemany(insert_query, records)
    connection.commit()

    cursor.execute("SELECT COUNT(*) FROM mountains")
    count = cursor.fetchone()[0]

    print("\nMountain import successful!")
    print("Total records in MySQL:", count)

except Exception as error:
    connection.rollback()
    print("Import failed:", error)

finally:
    cursor.close()
    connection.close()
