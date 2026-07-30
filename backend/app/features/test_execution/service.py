"""
==========================================================
Test Execution Service
==========================================================
"""

from fastapi import HTTPException
from sqlalchemy.ext.asyncio import AsyncSession

from app.features.test_execution.repository import TestExecutionRepository
from app.features.test_execution.schemas import (
    ExecutionSummary,
    ExecutionResult,
    ExecutionDetails,
)


class TestExecutionService:

    @staticmethod
    async def get_all_runs(
        db: AsyncSession,
    ):

        repository = TestExecutionRepository(db)

        runs = await repository.get_all_runs()

        response = []

        for run in runs:

            response.append(
                ExecutionSummary(
                    id=run.id,
                    executed_at=run.executed_at,
                    source_schema=run.source_schema,
                    target_schema=run.target_schema,
                    source_table=run.source_table,
                    target_table=run.target_table,
                    overall_status=run.overall_status,
                )
            )

        return response

    @staticmethod
    async def get_execution_details(
        db: AsyncSession,
        run_id: str,
    ):

        repository = TestExecutionRepository(db)

        run = await repository.get_run(run_id)

        if not run:
            raise HTTPException(
                status_code=404,
                detail="Execution not found."
            )

        results = await repository.get_results(run_id)

        return ExecutionDetails(
            run=ExecutionSummary(
                id=run.id,
                executed_at=run.executed_at,
                source_schema=run.source_schema,
                target_schema=run.target_schema,
                source_table=run.source_table,
                target_table=run.target_table,
                overall_status=run.overall_status,
            ),
            results=[
                ExecutionResult(
                    id=result.id,
                    test_name=result.test_name,
                    status=result.status,
                    source_value=result.source_value,
                    target_value=result.target_value,
                    message=result.message,
                )
                for result in results
            ],
        )