from uuid import UUID

from fastapi import APIRouter, Depends, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db
from app.features.connections.service import ConnectionService
from app.schemas.connection import (
    ConnectionCreate,
    ConnectionResponse,
    ConnectionTest,
    ConnectionTestResponse,
    ConnectionUpdate,
)

router = APIRouter()


@router.post(
    "",
    response_model=ConnectionResponse,
    status_code=status.HTTP_201_CREATED,
)
async def create_connection(
    payload: ConnectionCreate,
    db: AsyncSession = Depends(get_db),
):
    return await ConnectionService.create_connection(
        db,
        payload,
    )


@router.get(
    "",
    response_model=list[ConnectionResponse],
)
async def get_connections(
    db: AsyncSession = Depends(get_db),
):
    return await ConnectionService.get_connections(db)


@router.get(
    "/project/{project_id}",
    response_model=list[ConnectionResponse],
)
async def get_connections_by_project(
    project_id: UUID,
    db: AsyncSession = Depends(get_db),
):
    return await ConnectionService.get_connections_by_project(
        db,
        project_id,
    )


@router.get(
    "/{connection_id}",
    response_model=ConnectionResponse,
)
async def get_connection(
    connection_id: UUID,
    db: AsyncSession = Depends(get_db),
):
    return await ConnectionService.get_connection(
        db,
        connection_id,
    )


@router.put(
    "/{connection_id}",
    response_model=ConnectionResponse,
)
async def update_connection(
    connection_id: UUID,
    payload: ConnectionUpdate,
    db: AsyncSession = Depends(get_db),
):
    return await ConnectionService.update_connection(
        db,
        connection_id,
        payload,
    )


@router.delete(
    "/{connection_id}",
    status_code=status.HTTP_204_NO_CONTENT,
)
async def delete_connection(
    connection_id: UUID,
    db: AsyncSession = Depends(get_db),
):
    await ConnectionService.delete_connection(
        db,
        connection_id,
    )


@router.post(
    "/test",
    response_model=ConnectionTestResponse,
)
async def test_connection(
    payload: ConnectionTest,
):
    return await ConnectionService.test_connection(payload)