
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
    / "members.DBF"
)

print("Reading member data...")

members = pd.DataFrame(iter(DBF(DATA_PATH, load=True)))

print("Source records:", len(members))

columns = [
    "MEMBID", "EXPID", "PEAKID", "MYEAR", "MSEASON",
    "FNAME", "LNAME", "SEX", "AGE", "CITIZEN",
    "LEADER", "HIRED", "SHERPA", "MSUCCESS",
    "DEATH", "DEATHTYPE", "DEATHCLASS", "DEATHHGTM",
    "AMS", "WEATHER", "INJURY"
]

numeric_columns = {
    "MYEAR", "MSEASON", "AGE",
    "DEATHTYPE", "DEATHCLASS", "DEATHHGTM"
}

boolean_columns = {
    "LEADER", "HIRED", "SHERPA", "MSUCCESS",
    "DEATH", "AMS", "WEATHER", "INJURY"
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

    return value


records = [
    tuple(
        clean_value(column, value)
        for column, value in zip(columns, row)
    )
    for row in members[columns].itertuples(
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
        INSERT INTO members (
            membid, expid, peak_id, member_year, season,
            first_name, last_name, sex, age, citizenship,
            leader, hired, sherpa, summit_success,
            death, death_type, death_class, death_altitude,
            ams, weather, injury
        )
        VALUES (
            %s, %s, %s, %s, %s,
            %s, %s, %s, %s, %s,
            %s, %s, %s, %s,
            %s, %s, %s, %s,
            %s, %s, %s
        )
    """

    cursor.executemany(query, records)
    connection.commit()

    print("Member records imported:", cursor.rowcount)

    cursor.close()
    connection.close()

except mysql.connector.Error as error:
    print("Database import failed:", error)
