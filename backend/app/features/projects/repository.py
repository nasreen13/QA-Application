from uuid import UUID

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.project import Project


class ProjectRepository:

    @staticmethod
    async def create(
        db: AsyncSession,
        project: Project,
    ) -> Project:
        db.add(project)
        await db.commit()
        await db.refresh(project)
        return project

    @staticmethod
    async def get_all(
        db: AsyncSession,
    ) -> list[Project]:
        result = await db.execute(select(Project))
        return result.scalars().all()

    @staticmethod
    async def get_by_id(
        db: AsyncSession,
        project_id: UUID,
    ) -> Project | None:
        result = await db.execute(
            select(Project).where(Project.id == project_id)
        )
        return result.scalar_one_or_none()

    @staticmethod
    async def update(
        db: AsyncSession,
        project: Project,
    ) -> Project:
        await db.commit()
        await db.refresh(project)
        return project

    @staticmethod
    async def delete(
        db: AsyncSession,
        project: Project,
    ) -> None:
        await db.delete(project)
        await db.commit()