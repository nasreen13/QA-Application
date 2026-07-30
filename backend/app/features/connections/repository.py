from uuid import UUID

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.connection import Connection


class ConnectionRepository:
    @staticmethod
    async def create(
        db: AsyncSession,
        connection: Connection,
    ) -> Connection:
        db.add(connection)
        await db.commit()
        await db.refresh(connection)
        return connection

    @staticmethod
    async def get_all(
        db: AsyncSession,
    ) -> list[Connection]:
        result = await db.execute(
            select(Connection).order_by(Connection.created_at.desc())
        )
        return result.scalars().all()

    @staticmethod
    async def get_by_id(
        db: AsyncSession,
        connection_id: UUID,
    ) -> Connection | None:
        result = await db.execute(
            select(Connection).where(Connection.id == connection_id)
        )
        return result.scalar_one_or_none()

    @staticmethod
    async def get_by_project(
        db: AsyncSession,
        project_id: UUID,
    ) -> list[Connection]:
        result = await db.execute(
            select(Connection)
            .where(Connection.project_id == project_id)
            .order_by(Connection.created_at.desc())
        )
        return result.scalars().all()

    @staticmethod
    async def update(
        db: AsyncSession,
        connection: Connection,
    ) -> Connection:
        await db.commit()
        await db.refresh(connection)
        return connection

    @staticmethod
    async def delete(
        db: AsyncSession,
        connection: Connection,
    ) -> None:
        await db.delete(connection)
        await db.commit()