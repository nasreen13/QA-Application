from app.core.database_connectors.sqlserver import SQLServerConnector
from app.core.database_connectors.postgres import PostgresConnector
from app.core.database_connectors.mysql import MySQLConnector
from app.core.database_connectors.oracle import OracleConnector
from app.core.database_connectors.snowflake import SnowflakeConnector

from app.core.encryption import decrypt_password


class DatabaseFactory:

    @staticmethod
    def get_connector(connection):

        password = decrypt_password(
            connection.encrypted_password
        )

        db = connection.database_type.lower().strip()

        if db in ("sql server", "sqlserver"):

            connection_string = (
                "DRIVER={ODBC Driver 17 for SQL Server};"
                f"SERVER={connection.host},{connection.port};"
                f"DATABASE={connection.database_name};"
                f"UID={connection.username};"
                f"PWD={password};"
                "Encrypt=no;"
                "TrustServerCertificate=yes;"
            )

            return SQLServerConnector(connection_string)

        elif db == "postgresql":

            return PostgresConnector(...)

        elif db == "mysql":

            return MySQLConnector(...)

        elif db == "oracle":

            return OracleConnector(...)

        elif db == "snowflake":

            return SnowflakeConnector(...)

        raise ValueError(
            f"Unsupported database type {db}"
        )