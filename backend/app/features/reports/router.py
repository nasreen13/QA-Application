"""
==========================================================
Reports Router
==========================================================
"""

from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db

from app.features.reports.schemas import DashboardReport
from app.features.reports.service import ReportsService

router = APIRouter(
    prefix="/reports",
    tags=["Reports"],
)


@router.get(
    "/dashboard",
    response_model=DashboardReport,
)
async def get_dashboard_report(
    db: AsyncSession = Depends(get_db),
):
    """
    Dashboard analytics report.
    """

    return await ReportsService.get_dashboard_report(db)