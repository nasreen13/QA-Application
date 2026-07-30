"""
==========================================================
Metadata Service
==========================================================

Business logic for Metadata Explorer.

Responsibilities:
    • Validate requests
    • Call repository
    • Handle exceptions
    • Return clean responses
"""

from uuid import UUID

from fastapi import HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.features.metadata.repository import MetadataRepository

from app.features.metadata.schemas import QueryRequest


class MetadataService:

    # ======================================================
    # Schemas
    # ======================================================

    @staticmethod
    async def get_schemas(
        db: AsyncSession,
        connection_id: UUID,
    ):

        try:

            return await MetadataRepository.get_schemas(
                db,
                connection_id,
            )

        except Exception as ex:
            import traceback

            print("\n========== SCHEMA ERROR ==========")
            traceback.print_exc()
            print("Exception:", repr(ex))
            print("==================================\n")

            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=str(ex),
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

        if not schema.strip():
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Schema name is required.",
            )

        try:
            return await MetadataRepository.get_tables(
                db,
                connection_id,
                schema,
            )

        except Exception as ex:
            import traceback

            print("\n========== TABLE ERROR ==========")
            traceback.print_exc()
            print("Exception:", repr(ex))
            print("=================================\n")

            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=str(ex),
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

        if not schema.strip():

            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Schema name is required.",
            )

        if not table.strip():

            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Table name is required.",
            )

        try:

            return await MetadataRepository.get_columns(
                db,
                connection_id,
                schema,
                table,
            )

        except Exception as ex:
            import traceback

            print("\n========== COLUMN ERROR ==========")
            traceback.print_exc()
            print("Exception:", repr(ex))
            print("==================================")

            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=str(ex),
            )

                # ======================================================
    # Execute Query
    # ======================================================

    @staticmethod
    async def execute_query(
        db: AsyncSession,
        connection_id: UUID,
        request: QueryRequest,
    ):

        if not request.query.strip():

            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="SQL query is required.",
            )

        try:

            return await MetadataRepository.execute_query(
                db,
                connection_id,
                request.query,
            )

        except Exception as ex:

            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=str(ex),
            )