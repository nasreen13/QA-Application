from uuid import UUID, uuid4

import asyncpg
import pymysql
import pyodbc
import oracledb
import snowflake.connector

from fastapi import HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from app.core.encryption import encrypt_password
from app.features.connections.repository import ConnectionRepository
from app.models.connection import Connection
from app.schemas.connection import (
    ConnectionCreate,
    ConnectionUpdate,
    ConnectionTest,
)


class ConnectionService:

    @staticmethod
    async def create_connection(
        db: AsyncSession,
        payload: ConnectionCreate,
    ) -> Connection:

        connection = Connection(
            id=uuid4(),
            project_id=payload.project_id,
            name=payload.name,
            database_type=payload.database_type,
            connection_role=payload.connection_role,
            host=payload.host,
            port=payload.port,
            database_name=payload.database_name,
            username=payload.username,
            encrypted_password=encrypt_password(payload.password),   # Encrypt later
            status="ACTIVE",
        )

        return await ConnectionRepository.create(db, connection)

    @staticmethod
    async def get_connections(
        db: AsyncSession,
    ):
        return await ConnectionRepository.get_all(db)

    @staticmethod
    async def get_connections_by_project(
        db: AsyncSession,
        project_id: UUID,
    ):
        return await ConnectionRepository.get_by_project(
            db,
            project_id,
        )

    @staticmethod
    async def get_connection(
        db: AsyncSession,
        connection_id: UUID,
    ) -> Connection:

        connection = await ConnectionRepository.get_by_id(
            db,
            connection_id,
        )

        if connection is None:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Connection not found",
            )

        return connection

    @staticmethod
    async def update_connection(
        db: AsyncSession,
        connection_id: UUID,
        payload: ConnectionUpdate,
    ) -> Connection:

        connection = await ConnectionService.get_connection(
            db,
            connection_id,
        )

        for key, value in payload.model_dump(exclude_unset=True).items():

            if key == "password":
                setattr(
                    connection,
                    "encrypted_password",
                    encrypt_password(value),
                )
            else:
                setattr(connection, key, value)

        return await ConnectionRepository.update(
            db,
            connection,
        )

    @staticmethod
    async def delete_connection(
        db: AsyncSession,
        connection_id: UUID,
    ):

        connection = await ConnectionService.get_connection(
            db,
            connection_id,
        )

        await ConnectionRepository.delete(
            db,
            connection,
        )

    @staticmethod
    async def test_connection(
        payload: ConnectionTest,
    ):
        db_type = payload.database_type.strip().lower()

        try:

            # PostgreSQL
            if db_type == "postgresql":

                conn = await asyncpg.connect(
                    host=payload.host,
                    port=payload.port,
                    user=payload.username,
                    password=payload.password,
                    database=payload.database_name,
                    timeout=10,
                )

                try:
                    version = await conn.fetchval(
                        "SELECT version();"
                    )
                finally:
                    await conn.close()

                return {
                    "success": True,
                    "message": (
                        f"PostgreSQL connection successful.\n{version}"
                    ),
                }

            # MySQL
            elif db_type == "mysql":

                conn = pymysql.connect(
                    host=payload.host,
                    port=payload.port,
                    user=payload.username,
                    password=payload.password,
                    database=payload.database_name,
                    connect_timeout=10,
                )

                try:
                    with conn.cursor() as cursor:
                        cursor.execute("SELECT VERSION();")
                        version = cursor.fetchone()[0]
                finally:
                    conn.close()

                return {
                    "success": True,
                    "message": (
                        f"MySQL connection successful.\n{version}"
                    ),
                }

            # SQL Server
            elif db_type in (
                "sql server",
                "sqlserver",
            ):

                connection_string = (
                    "DRIVER={ODBC Driver 17 for SQL Server};"
                    f"SERVER={payload.host},{payload.port};"
                    f"DATABASE={payload.database_name};"
                    f"UID={payload.username};"
                    f"PWD={payload.password};"
                    "Encrypt=no;"
                    "TrustServerCertificate=yes;"
                )

                conn = pyodbc.connect(
                    connection_string,
                    timeout=10,
                )

                try:
                    cursor = conn.cursor()
                    cursor.execute(
                        "SELECT @@VERSION"
                    )
                    version = cursor.fetchone()[0]
                    cursor.close()
                finally:
                    conn.close()

                return {
                    "success": True,
                    "message": (
                        f"SQL Server connection successful.\n{version}"
                    ),
                }

            # Oracle
            elif db_type == "oracle":

                dsn = (
                    f"{payload.host}:"
                    f"{payload.port}/"
                    f"{payload.database_name}"
                )

                conn = oracledb.connect(
                    user=payload.username,
                    password=payload.password,
                    dsn=dsn,
                )

                try:
                    cursor = conn.cursor()
                    cursor.execute(
                        "SELECT * FROM v$version WHERE ROWNUM = 1"
                    )
                    version = cursor.fetchone()[0]
                    cursor.close()
                finally:
                    conn.close()

                return {
                    "success": True,
                    "message": (
                        f"Oracle connection successful.\n{version}"
                    ),
                }

            # Snowflake
            elif db_type == "snowflake":

                conn = snowflake.connector.connect(
                    account=payload.host,
                    user=payload.username,
                    password=payload.password,
                    database=payload.database_name,
                    warehouse="COMPUTE_WH",
                )

                try:
                    cursor = conn.cursor()
                    cursor.execute(
                        "SELECT CURRENT_VERSION()"
                    )
                    version = cursor.fetchone()[0]
                    cursor.close()
                finally:
                    conn.close()

                return {
                    "success": True,
                    "message": (
                        f"Snowflake connection successful.\n{version}"
                    ),
                }

            else:

                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail=(
                        "Unsupported database type: "
                        f"{payload.database_type}"
                    ),
                )

        except HTTPException:
            raise

        except Exception as ex:

            return {
                "success": False,
                "message": str(ex),
            }