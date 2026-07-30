from uuid import uuid4, UUID

from fastapi import HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.features.projects.repository import ProjectRepository
from app.models.project import Project
from app.schemas.project import ProjectCreate, ProjectUpdate


class ProjectService:

    @staticmethod
    async def create_project(
        db: AsyncSession,
        payload: ProjectCreate,
        user_id: UUID,
    ) -> Project:

        project = Project(
            id=uuid4(),
            name=payload.name,
            description=payload.description,
            created_by=user_id,
        )

        return await ProjectRepository.create(db, project)

    @staticmethod
    async def get_projects(db: AsyncSession):
        return await ProjectRepository.get_all(db)

    @staticmethod
    async def get_project(
        db: AsyncSession,
        project_id: UUID,
    ) -> Project:

        project = await ProjectRepository.get_by_id(db, project_id)

        if not project:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Project not found",
            )

        return project

    @staticmethod
    async def update_project(
        db: AsyncSession,
        project_id: UUID,
        payload: ProjectUpdate,
    ) -> Project:

        project = await ProjectService.get_project(db, project_id)

        if payload.name is not None:
            project.name = payload.name

        if payload.description is not None:
            project.description = payload.description

        if payload.status is not None:
            project.status = payload.status

        return await ProjectRepository.update(db, project)

    @staticmethod
    async def delete_project(
        db: AsyncSession,
        project_id: UUID,
    ):

        project = await ProjectService.get_project(db, project_id)

        await ProjectRepository.delete(db, project)