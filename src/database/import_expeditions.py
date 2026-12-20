
import pandas as pd
import mysql.connector
from dbfread import DBF
from getpass import getpass
from pathlib import Path

PROJECT_ROOT = Path(__file__).resolve().parents[2]

DATA_PATH = (
    PROJECT_ROOT
    / "Data"
    / "raw"
    / "Himalayan Database"
    / "HIMDATA"
    / "exped.DBF"
)

print("Reading expedition data...")

expeditions = pd.DataFrame(
    iter(DBF(DATA_PATH, load=True))
)

print("Source records:", len(expeditions))

columns = [
    "EXPID", "PEAKID", "YEAR", "SEASON", "HOST",
    "NATION", "ROUTE1", "ROUTE2", "ROUTE3", "ROUTE4",
    "SUCCESS1", "SUCCESS2", "SUCCESS3", "SUCCESS4",
    "BCDATE", "SMTDATE", "SMTDAYS", "TOTDAYS",
    "HIGHPOINT", "CAMPS", "TOTMEMBERS", "SMTMEMBERS",
    "MDEATHS", "HDEATHS", "O2USED"
]

numeric_columns = {
    "YEAR", "SEASON", "HOST", "SMTDAYS", "TOTDAYS",
    "HIGHPOINT", "CAMPS", "TOTMEMBERS", "SMTMEMBERS",
    "MDEATHS", "HDEATHS"
}

boolean_columns = {
    "SUCCESS1", "SUCCESS2", "SUCCESS3", "SUCCESS4", "O2USED"
}

def clean_value(column, value):
    if pd.isna(value) or value == "":
        return None

    if column in numeric_columns:
        try:
            return int(value)
        except (ValueError, TypeError):
            return None

    if column in boolean_columns:
        return bool(value)

    if hasattr(value, "date"):
        return value.date()

    return value


records = [
    tuple(
        clean_value(column, value)
        for column, value in zip(columns, row)
    )
    for row in expeditions[columns].itertuples(
        index=False, name=None
    )
]

print("Prepared records:", len(records))

password = getpass("Enter PeakRisk database password: ")

try:
    connection = mysql.connector.connect(
        host="127.0.0.1",
        port=3306,
        user="peakrisk_app",
        password=password,
        database="peakrisk"
    )

    cursor = connection.cursor()

    query = """
        INSERT INTO expeditions (
            expid, peak_id, expedition_year, season, host,
            nation, route1, route2, route3, route4,
            success1, success2, success3, success4,
            base_camp_date, summit_date, summit_days, total_days,
            highpoint, camps, total_members, summit_members,
            member_deaths, hired_deaths, oxygen_used
        )
        VALUES (
            %s, %s, %s, %s, %s,
            %s, %s, %s, %s, %s,
            %s, %s, %s, %s,
            %s, %s, %s, %s,
            %s, %s, %s, %s,
            %s, %s, %s
        )
    """

    cursor.executemany(query, records)
    connection.commit()

    print("Expedition records imported:", cursor.rowcount)

    cursor.close()
    connection.close()

except mysql.connector.Error as error:
    print("Database import failed:", error)
