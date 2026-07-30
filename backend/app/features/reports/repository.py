"""
==========================================================
Reports Repository
==========================================================
"""

from datetime import date

from sqlalchemy import func
from sqlalchemy import desc
from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.execution_history import QARun
from app.models.execution_history import QARunResult


class ReportsRepository:

    @staticmethod
    async def get_total_runs(db: AsyncSession) -> int:
        result = await db.execute(
            select(func.count(QARun.id))
        )
        return result.scalar() or 0

    @staticmethod
    async def get_passed_runs(db: AsyncSession) -> int:
        result = await db.execute(
            select(func.count(QARun.id)).where(
                QARun.overall_status == "PASS"
            )
        )
        return result.scalar() or 0

    @staticmethod
    async def get_failed_runs(db: AsyncSession) -> int:
        result = await db.execute(
            select(func.count(QARun.id)).where(
                QARun.overall_status == "FAIL"
            )
        )
        return result.scalar() or 0

    @staticmethod
    async def get_today_runs(db: AsyncSession) -> int:
        result = await db.execute(
            select(func.count(QARun.id)).where(
                func.date(QARun.executed_at) == date.today()
            )
        )
        return result.scalar() or 0

    @staticmethod
    async def get_total_tables(db: AsyncSession) -> int:
        result = await db.execute(
            select(func.count(func.distinct(QARun.source_table)))
        )
        return result.scalar() or 0

    @staticmethod
    async def get_status_chart(db: AsyncSession):
        passed_runs = await ReportsRepository.get_passed_runs(db)
        failed_runs = await ReportsRepository.get_failed_runs(db)

        return [
            {
                "name": "PASS",
                "value": passed_runs,
            },
            {
                "name": "FAIL",
                "value": failed_runs,
            },
        ]

    @staticmethod
    async def get_recent_executions(
        db: AsyncSession,
        limit: int = 5,
    ):
        result = await db.execute(
            select(QARun)
            .order_by(desc(QARun.executed_at))
            .limit(limit)
        )

        return result.scalars().all()

    @staticmethod
    async def get_execution_trend(db: AsyncSession):

        result = await db.execute(
            select(
                func.date(QARun.executed_at).label("day"),
                func.count(QARun.id).label("runs"),
            )
            .group_by(func.date(QARun.executed_at))
            .order_by(func.date(QARun.executed_at))
        )

        return result.all()

    @staticmethod
    async def get_validation_summary(
        db: AsyncSession,
    ):
        result = await db.execute(
            select(
                QARunResult.test_name,
                QARunResult.status,
                func.count().label("count"),
            )
            .group_by(
                QARunResult.test_name,
                QARunResult.status,
            )
        )

        rows = result.all()

        summary = {}

        for row in rows:

            if row.test_name not in summary:
                summary[row.test_name] = {
                    "passed": 0,
                    "failed": 0,
                }

            if row.status == "PASS":
                summary[row.test_name]["passed"] = row.count
            else:
                summary[row.test_name]["failed"] = row.count

        return summary