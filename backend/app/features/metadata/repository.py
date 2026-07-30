"""
==========================================================
Metadata Repository
==========================================================

Responsible for fetching metadata from external databases.

Currently supports:
    • PostgreSQL

Future:
    • MySQL
    • SQL Server
    • Oracle
    • Snowflake
"""
import aiomysql
from uuid import UUID
import pyodbc
import asyncpg
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.connection import Connection
from app.core.encryption import decrypt_password

from app.features.metadata import queries


class MetadataRepository:

    # ======================================================
    # Internal Helpers
    # ======================================================

    @staticmethod
    async def _get_connection(
        db: AsyncSession,
        connection_id: UUID,
    ) -> Connection | None:

        result = await db.execute(
            select(Connection).where(
                Connection.id == connection_id
            )
        )

        return result.scalar_one_or_none()

    @staticmethod
    async def _connect_postgres(
        connection: Connection,
    ) -> asyncpg.Connection:

        password = decrypt_password(
            connection.encrypted_password
        )

        return await asyncpg.connect(
            host=connection.host,
            port=connection.port,
            user=connection.username,
            password=password,
            database=connection.database_name,
            timeout=10,
        )

    @staticmethod
    async def _connect_mysql(connection: Connection):

        password = decrypt_password(
            connection.encrypted_password
        )

        return await aiomysql.connect(
            host=connection.host,
            port=connection.port,
            user=connection.username,
            password=password,
            db=connection.database_name,
            autocommit=True,
        )

    @staticmethod
    async def _connect_sqlserver(
        connection: Connection,
    ):

        password = decrypt_password(
            connection.encrypted_password
        ) 

        conn_str = (
        "DRIVER={ODBC Driver 17 for SQL Server};"
        f"SERVER={connection.host},{connection.port};"
        f"DATABASE={connection.database_name};"
        f"UID={connection.username};"
        f"PWD={password};"
        "TrustServerCertificate=yes;"
        )

        return pyodbc.connect(conn_str)

    @staticmethod
    async def _connect_external_database(
        connection: Connection,
    ):

        db_type = (
            connection.database_type
            .lower()
            .strip()
            .replace(" ", "")
        )

        if db_type == "postgresql":
            return await MetadataRepository._connect_postgres(connection)

        elif db_type == "sqlserver":
            return await MetadataRepository._connect_sqlserver(connection)

        elif db_type == "mysql":
            return await MetadataRepository._connect_mysql(connection)

        raise Exception(
            f"Unsupported database type: {connection.database_type}"
        )
    # ======================================================
    # Schemas
    # ======================================================

    @staticmethod
    async def get_schemas(
        db: AsyncSession,
        connection_id: UUID,
    ):

        connection = await MetadataRepository._get_connection(
            db,
            connection_id,
        )

        if connection is None:
            raise Exception("Connection not found.")

        db_type = (
            connection.database_type
            .lower()
            .strip()
            .replace(" ", "")
        )

        if db_type == "postgresql":

            conn = await MetadataRepository._connect_postgres(connection)

            try:

                rows = await conn.fetch(
                    queries.POSTGRES_SCHEMAS
                )

                return [
                    {"name": row["schema_name"]}
                    for row in rows
                ]

            finally:
                await conn.close()

        elif db_type == "sqlserver":

            conn = await MetadataRepository._connect_sqlserver(connection)

            try:

                cursor = conn.cursor()

                cursor.execute(
                    queries.SQLSERVER_SCHEMAS
                )

                rows = cursor.fetchall()

                return [
                    {"name": row.schema_name}
                    for row in rows
                ]

            finally:
                conn.close()

        elif db_type == "mysql":

            conn = await MetadataRepository._connect_mysql(connection)

            try:
                async with conn.cursor(aiomysql.DictCursor) as cursor:

                    await cursor.execute(
                        queries.MYSQL_SCHEMAS
                    )

                    rows = await cursor.fetchall()
                    if rows:
                        print(rows[0])

                    return [
                        {"name": row["schema_name"]}
                        for row in rows
                    ]

            finally:
                conn.close()

        raise Exception(
            f"Unsupported database type: {connection.database_type}"
        )

    # ======================================================
    # Tables
    # ======================================================

    @staticmethod
    async def get_tables(
        db: AsyncSession,
        connection_id: UUID,
        schema: str,
    ):

        connection = await MetadataRepository._get_connection(
            db,
            connection_id,
        )

        print("\n========== METADATA DEBUG ==========")
        print(f"Connection ID   : {connection.id}")
        print(f"Server          : {connection.host}")
        print(f"Database        : {connection.database_name}")
        print(f"Schema          : {schema}")
        print("====================================\n")

        if connection is None:
            raise Exception("Connection not found.")

        db_type = (
    connection.database_type
    .lower()
    .strip()
    .replace(" ", "")
    )

        if db_type == "postgresql":

            conn = await MetadataRepository._connect_postgres(connection)

            try:

                rows = await conn.fetch(
                    queries.POSTGRES_TABLES,
                    schema,
                )

                return [
                    {
                        "schema": schema,
                        "name": row["table_name"],
                        "table_type": "BASE TABLE",
                    }
                    for row in rows
                ]

            finally:
                await conn.close()

        elif db_type == "sqlserver":

            conn = await MetadataRepository._connect_sqlserver(connection)

            try:

                cursor = conn.cursor()

                cursor.execute(
                    queries.SQLSERVER_TABLES,
                    schema,
                )

                rows = cursor.fetchall()
                print("Number of rows:", len(rows))

                for row in rows:
                    print(row.table_name)

                return [
                    {
                        "schema": schema,
                        "name": row.table_name,
                        "table_type": "BASE TABLE",
                    }
                    for row in rows
                ]

            finally:

                conn.close()

        elif db_type == "mysql":

            conn = await MetadataRepository._connect_mysql(connection)

            try:

                async with conn.cursor(aiomysql.DictCursor) as cursor:

                    await cursor.execute(
                        queries.MYSQL_TABLES,
                        (schema,)
                    )

                    rows = await cursor.fetchall()

                    if rows:
                        print(rows[0])
                    else:
                        print("No tables returned")

                    return [
                        {
                            "schema": schema,
                            "name": row["table_name"],
                            "table_type": "BASE TABLE",
                        }
                        for row in rows
                    ]

            finally:
                conn.close()           

        raise Exception(
            f"Unsupported database type: {connection.database_type}"
        )

    # ======================================================
    # Columns
    # ======================================================

    @staticmethod
    async def get_columns(
        db: AsyncSession,
        connection_id: UUID,
        schema: str,
        table: str,
    ):

        connection = await MetadataRepository._get_connection(
            db,
            connection_id,
        )

        if connection is None:
            raise Exception("Connection not found.")

        db_type = (
            connection.database_type
            .lower()
            .strip()
            .replace(" ", "")
        )

        if db_type == "postgresql":

            conn = await MetadataRepository._connect_postgres(connection)

            try:

                rows = await conn.fetch(
                    queries.POSTGRES_COLUMNS,
                    schema,
                    table,
                )

                return [
                    {
                        "name": row["column_name"],
                        "data_type": row["data_type"],
                        "nullable": row["is_nullable"] == "YES",
                        "max_length": row["character_maximum_length"],
                        "precision": row["numeric_precision"],
                        "scale": row["numeric_scale"],
                    }
                    for row in rows
                ]

            finally:
                await conn.close()

        elif db_type == "sqlserver":

            conn = await MetadataRepository._connect_sqlserver(connection)

            try:

                cursor = conn.cursor()

                cursor.execute(
                    queries.SQLSERVER_COLUMNS,
                    schema,
                    table,
                )

                rows = cursor.fetchall()

                return [
                    {
                        "name": row.column_name,
                        "data_type": row.data_type,
                        "nullable": row.is_nullable == "YES",
                        "max_length": row.character_maximum_length,
                        "precision": row.numeric_precision,
                        "scale": row.numeric_scale,
                    }
                    for row in rows
                ]

            finally:

                conn.close()

        elif db_type == "mysql":

            conn = await MetadataRepository._connect_mysql(connection)

            try:

                async with conn.cursor(aiomysql.DictCursor) as cursor:

                    await cursor.execute(
                        queries.MYSQL_COLUMNS,
                        (schema, table)
                    )

                    rows = await cursor.fetchall()

                    if rows:
                        print(rows[0])
                    else:
                        print("No columns returned")

                    return [
                        {
                            "name": row["column_name"],
                            "data_type": row["data_type"],
                            "nullable": row["is_nullable"] == "YES",
                            "max_length": row["character_maximum_length"],
                            "precision": row["numeric_precision"],
                            "scale": row["numeric_scale"],
                        }
                        for row in rows
                    ]

            finally:
                conn.close()

        raise Exception(
            f"Unsupported database type: {connection.database_type}"
        )

            # ======================================================
    # Execute Query
    # ======================================================

    @staticmethod
    async def execute_query(
        db: AsyncSession,
        connection_id: UUID,
        query: str,
    ):
        connection = await MetadataRepository._get_connection(
            db,
            connection_id,
        )

        if connection is None:
            raise Exception("Connection not found.")

        db_type = (
            connection.database_type
            .lower()
            .strip()
            .replace(" ", "")
        )

        if db_type == "postgresql":

            conn = await MetadataRepository._connect_postgres(connection)

            try:
                records = await conn.fetch(query)

                columns = (
                    list(records[0].keys())
                    if records
                    else []
                )

                rows = [
                    list(record.values())
                    for record in records
                ]

                return {
                    "columns": columns,
                    "rows": rows,
                }

            finally:
                await conn.close()

        elif db_type == "sqlserver":

            conn = await MetadataRepository._connect_sqlserver(connection)

            try:
                cursor = conn.cursor()
                cursor.execute(query)

                columns = [
                    column[0]
                    for column in cursor.description
                ] if cursor.description else []

                rows = [
                    list(row)
                    for row in cursor.fetchall()
                ]

                return {
                    "columns": columns,
                    "rows": rows,
                }

            finally:
                conn.close()

        elif db_type == "mysql":

            conn = await MetadataRepository._connect_mysql(connection)

            try:

                async with conn.cursor(aiomysql.DictCursor) as cursor:

                    await cursor.execute(query)

                    rows = await cursor.fetchall()

                    columns = list(rows[0].keys()) if rows else []

                    data = [
                        list(row.values())
                        for row in rows
                    ]

                    return {
                        "columns": columns,
                        "rows": data,
                    }

            finally:
                conn.close()

        raise Exception(
            f"Unsupported database type: {connection.database_type}"
        )