import pyodbc

from app.core.database_connectors.base import BaseConnector


class SQLServerConnector(BaseConnector):

    def __init__(
        self,
        connection_string: str,
    ):
        self.connection_string = connection_string
        self.connection = None

    def connect(self):

        self.connection = pyodbc.connect(
            self.connection_string,
            timeout=10,
        )

    def execute_query(
        self,
        query: str,
        params=None,
    ):

        cursor = self.connection.cursor()

        cursor.execute(query, params or ())

        rows = cursor.fetchall()

        cursor.close()

        return rows

    def execute_scalar(
        self,
        query: str,
        params=None,
    ):

        cursor = self.connection.cursor()

        cursor.execute(query, params or ())

        value = cursor.fetchone()[0]

        cursor.close()

        return value

    def close(self):

        if self.connection:

            self.connection.close()