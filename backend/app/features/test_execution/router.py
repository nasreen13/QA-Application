"""
==========================================================
Test Execution Router
==========================================================
"""

from typing import List

from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db
from app.features.test_execution.schemas import (
    ExecutionSummary,
    ExecutionDetails,
)
from app.features.test_execution.service import TestExecutionService

router = APIRouter(
    prefix="/executions",
    tags=["Test Execution"],
)


@router.get(
    "",
    response_model=List[ExecutionSummary],
)
async def get_all_executions(
    db: AsyncSession = Depends(get_db),
):
    return await TestExecutionService.get_all_runs(db)


@router.get(
    "/{run_id}",
    response_model=ExecutionDetails,
)
async def get_execution_details(
    run_id: str,
    db: AsyncSession = Depends(get_db),
):
    return await TestExecutionService.get_execution_details(
        db,
        run_id,
    )