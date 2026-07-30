"""
==========================================================
QA Tests Router
==========================================================

API endpoints for executing Data QA Tests.
"""

from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db

from app.features.qa_tests.schemas import (
    RunQATestsRequest,
    RunQATestsResponse,
)

from app.features.qa_tests.service import (
    QATestsService,
)

router = APIRouter(
    tags=["QA Tests"],
)


# ==========================================================
# Run QA Tests
# ==========================================================

@router.post(
    "/run",
    response_model=RunQATestsResponse,
)
async def run_tests(
    request: RunQATestsRequest,
    db: AsyncSession = Depends(get_db),
):

    return await QATestsService.run_tests(
        db,
        request,
    )