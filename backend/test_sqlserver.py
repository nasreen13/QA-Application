import pyodbc

conn = pyodbc.connect(
    "DRIVER={ODBC Driver 17 for SQL Server};"
    "SERVER=10.100.132.90,1433;"
    "DATABASE=HandsOnPractice;"
    "UID=I2026_Nasreen;"
    "PWD=Nasreen2004;"
    "Encrypt=no;"
    "TrustServerCertificate=yes;"
)

print("Connected!")

cursor = conn.cursor()
cursor.execute("SELECT @@SERVERNAME")
print(cursor.fetchone())

conn.close()