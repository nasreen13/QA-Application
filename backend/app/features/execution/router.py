from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db

from app.schemas.execution import (
    ExecutionCreate,
    ExecutionResponse,
)

from app.features.execution.service import ExecutionService
from app.features.execution.repository import ExecutionRepository

router = APIRouter(
    prefix="/execution",
    tags=["Execution"],
)


# ======================================================
# Run Execution
# ======================================================

@router.post(
    "/run",
    response_model=ExecutionResponse,
    status_code=status.HTTP_201_CREATED,
)
async def run_execution(
    request: ExecutionCreate,
    db: AsyncSession = Depends(get_db),
):
    """
    Execute a QA validation rule between source and target.
    """

    execution = await ExecutionService.run_execution(
        db=db,
        request=request,
    )

    return execution


# ======================================================
# Get Execution by ID
# ======================================================

@router.get(
    "/{execution_id}",
    response_model=ExecutionResponse,
)
async def get_execution(
    execution_id: UUID,
    db: AsyncSession = Depends(get_db),
):
    execution = await ExecutionRepository.get_by_id(
        db=db,
        execution_id=execution_id,
    )

    if execution is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Execution not found.",
        )

    return execution


# ======================================================
# Get Executions by Project
# ======================================================

@router.get(
    "/project/{project_id}",
    response_model=list[ExecutionResponse],
)
async def get_project_executions(
    project_id: UUID,
    db: AsyncSession = Depends(get_db),
):
    executions = await ExecutionRepository.get_by_project(
        db=db,
        project_id=project_id,
    )

    return executions


# ======================================================
# Delete Execution
# ======================================================

@router.delete(
    "/{execution_id}",
    status_code=status.HTTP_204_NO_CONTENT,
)
async def delete_execution(
    execution_id: UUID,
    db: AsyncSession = Depends(get_db),
):
    execution = await ExecutionRepository.get_by_id(
        db=db,
        execution_id=execution_id,
    )

    if execution is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Execution not found.",
        )

    await ExecutionRepository.delete(
        db=db,
        execution=execution,
    )

    return None