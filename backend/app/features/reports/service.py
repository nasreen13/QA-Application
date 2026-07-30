"""
==========================================================
Reports Service
==========================================================
"""

from datetime import datetime

from sqlalchemy.ext.asyncio import AsyncSession

from app.features.reports.repository import ReportsRepository
from app.features.reports.schemas import (
    DashboardReport,
    RecentExecution,
    StatusChartItem,
    TrendChartItem,
    ValidationSummaryItem,
)


class ReportsService:

    @staticmethod
    async def get_dashboard_report(
        db: AsyncSession,
    ) -> DashboardReport:
        """
        Generate dashboard analytics report.
        """

        # ===============================
        # KPI Statistics
        # ===============================

        total_runs = await ReportsRepository.get_total_runs(db)
        passed_runs = await ReportsRepository.get_passed_runs(db)
        failed_runs = await ReportsRepository.get_failed_runs(db)
        today_runs = await ReportsRepository.get_today_runs(db)
        total_tables = await ReportsRepository.get_total_tables(db)

        # ===============================
        # Status Chart
        # ===============================

        status_chart = await ReportsRepository.get_status_chart(db)

        # ===============================
        # Recent Executions
        # ===============================

        recent_runs = await ReportsRepository.get_recent_executions(db)

        recent_executions = [
            RecentExecution(
                run_id=str(run.id),
                source_table=run.source_table,
                target_table=run.target_table,
                status=run.overall_status,
                executed_at=run.executed_at.strftime(
                    "%d-%m-%Y %H:%M"
                ),
            )
            for run in recent_runs
        ]

        # ===============================
        # Execution Trend
        # ===============================

        trend_rows = await ReportsRepository.get_execution_trend(db)

        trend_chart = []

        for row in trend_rows:

            # PostgreSQL may return either
            # a string or a date object.
            if isinstance(row.day, str):
                formatted_date = datetime.strptime(
                    row.day,
                    "%Y-%m-%d",
                ).strftime("%d-%b")
            else:
                formatted_date = row.day.strftime("%d-%b")

            trend_chart.append(
                TrendChartItem(
                    date=formatted_date,
                    runs=row.runs,
                )
            )

        validation_data = await ReportsRepository.get_validation_summary(db)

        validation_summary = [
            ValidationSummaryItem(
                test_name=name,
                passed=values["passed"],
                failed=values["failed"],
            )
            for name, values in validation_data.items()
        ]

        # ===============================
        # Success Rate
        # ===============================

        success_rate = (
            round((passed_runs / total_runs) * 100, 2)
            if total_runs > 0
            else 0.0
        )

        # ===============================
        # Dashboard Response
        # ===============================

        return DashboardReport(
            total_runs=total_runs,
            passed_runs=passed_runs,
            failed_runs=failed_runs,
            success_rate=success_rate,
            today_runs=today_runs,
            total_tables=total_tables,
            status_chart=[
                StatusChartItem(**item)
                for item in status_chart
            ],
            recent_executions=recent_executions,
            trend_chart=trend_chart,
            validation_summary=validation_summary,
        )