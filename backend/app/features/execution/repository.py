from uuid import UUID

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.execution import Execution


class ExecutionRepository:

    @staticmethod
    async def create(
        db: AsyncSession,
        execution: Execution,
    ) -> Execution:
        db.add(execution)
        await db.commit()
        await db.refresh(execution)
        return execution

    @staticmethod
    async def update(
        db: AsyncSession,
        execution: Execution,
    ) -> Execution:
        await db.commit()
        await db.refresh(execution)
        return execution

    @staticmethod
    async def save(
        db: AsyncSession,
        execution: Execution,
    ) -> Execution:
        """
        Save changes made to an existing execution.
        """
        await db.commit()
        await db.refresh(execution)
        return execution

    @staticmethod
    async def update_status(
        db: AsyncSession,
        execution: Execution,
        status: str,
        source_result: str | None = None,
        target_result: str | None = None,
        comparison_result: str | None = None,
    ) -> Execution:
        """
        Update execution status and validation results.
        """

        execution.status = status
        execution.source_result = source_result
        execution.target_result = target_result
        execution.comparison_result = comparison_result

        await db.commit()
        await db.refresh(execution)

        return execution

    @staticmethod
    async def get_by_id(
        db: AsyncSession,
        execution_id: UUID,
    ) -> Execution | None:
        result = await db.execute(
            select(Execution).where(
                Execution.id == execution_id
            )
        )
        return result.scalar_one_or_none()

    @staticmethod
    async def get_all(
        db: AsyncSession,
    ) -> list[Execution]:
        result = await db.execute(
            select(Execution).order_by(
                Execution.executed_at.desc()
            )
        )
        return list(result.scalars().all())

    @staticmethod
    async def get_by_project(
        db: AsyncSession,
        project_id: UUID,
    ) -> list[Execution]:
        result = await db.execute(
            select(Execution)
            .where(
                Execution.project_id == project_id
            )
            .order_by(
                Execution.executed_at.desc()
            )
        )

        return list(result.scalars().all())

    @staticmethod
    async def delete(
        db: AsyncSession,
        execution: Execution,
    ) -> None:
        await db.delete(execution)
        await db.commit()