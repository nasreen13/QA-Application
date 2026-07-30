"""
==========================================================
Test Execution Repository
==========================================================
"""

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.execution_history import QARun, QARunResult


class TestExecutionRepository:

    def __init__(self, db: AsyncSession):
        self.db = db

    async def get_all_runs(self):

        result = await self.db.execute(
            select(QARun).order_by(QARun.executed_at.desc())
        )

        return result.scalars().all()

    async def get_run(self, run_id: str) -> QARun | None:
        result = await self.db.execute(
            select(QARun).where(QARun.id == run_id)
        )
        return result.scalar_one_or_none()

    async def get_results(self, run_id: str) -> list[QARunResult]:
        result = await self.db.execute(
            select(QARunResult)
            .where(QARunResult.run_id == run_id)
            .order_by(QARunResult.test_name)
        )
        return list(result.scalars().all())