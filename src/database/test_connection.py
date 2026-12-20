
import mysql.connector
from getpass import getpass

password = getpass("Enter PeakRisk database password: ")

print("Password entered:", bool(password))

try:
    connection = mysql.connector.connect(
        host="127.0.0.1",
        port=3306,
        user="peakrisk_app",
        password=password,
        database="peakrisk"
    )

    print("\nSuccessfully connected to PeakRisk!")

    cursor = connection.cursor()
    cursor.execute("SHOW TABLES")

    print("\nAvailable tables:")
    for table in cursor.fetchall():
        print(table[0])

    cursor.close()
    connection.close()

except mysql.connector.Error as error:
    print("Database connection failed:", error)
