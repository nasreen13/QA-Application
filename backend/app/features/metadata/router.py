"""
==========================================================
Metadata Router
==========================================================

API endpoints for Metadata Explorer.
"""

from uuid import UUID

from fastapi import APIRouter, Depends, Query
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db
from app.features.metadata.service import MetadataService

from app.features.metadata.schemas import QueryRequest

router = APIRouter(
    tags=["Metadata Explorer"],
)


# ==========================================================
# Get Schemas
# ==========================================================

@router.get(
    "/{connection_id}/schemas",
)
async def get_schemas(
    connection_id: UUID,
    db: AsyncSession = Depends(get_db),
):

    return await MetadataService.get_schemas(
        db,
        connection_id,
    )


# ==========================================================
# Get Tables
# ==========================================================

@router.get(
    "/{connection_id}/tables",
)
async def get_tables(
    connection_id: UUID,
    schema: str = Query(...),
    db: AsyncSession = Depends(get_db),
):

    return await MetadataService.get_tables(
        db,
        connection_id,
        schema,
    )


# ==========================================================
# Get Columns
# ==========================================================

@router.get(
    "/{connection_id}/columns",
)
async def get_columns(
    connection_id: UUID,
    schema: str = Query(...),
    table: str = Query(...),
    db: AsyncSession = Depends(get_db),
):

    return await MetadataService.get_columns(
        db,
        connection_id,
        schema,
        table,
    )

    # ==========================================================
# Execute Query
# ==========================================================

@router.post(
    "/{connection_id}/query",
)
async def execute_query(
    connection_id: UUID,
    request: QueryRequest,
    db: AsyncSession = Depends(get_db),
):

    return await MetadataService.execute_query(
        db,
        connection_id,
        request,
    )