from datetime import datetime
from uuid import uuid4

from sqlalchemy.ext.asyncio import AsyncSession

from app.models.execution_history import QARun, QARunResult


class ExecutionHistoryRepository:

    def __init__(self, db: AsyncSession):
        self.db = db

    async def create_run(
        self,
        source_connection_id: str,
        target_connection_id: str,
        source_schema: str,
        target_schema: str,
        source_table: str,
        target_table: str,
        overall_status: str,
    ) -> str:

        run = QARun(
            id=str(uuid4()),
            executed_at=datetime.utcnow(),

            # Convert UUID objects to string
            source_connection_id=str(source_connection_id),
            target_connection_id=str(target_connection_id),

            source_schema=source_schema,
            target_schema=target_schema,
            source_table=source_table,
            target_table=target_table,
            overall_status=overall_status,
        )

        self.db.add(run)
        await self.db.flush()

        return run.id

    async def create_result(
        self,
        run_id: str,
        test_name: str,
        status: str,
        source_value: str | None,
        target_value: str | None,
        message: str,
    ):

        result = QARunResult(
            id=str(uuid4()),
            run_id=str(run_id),
            test_name=test_name,
            status=status,
            source_value=str(source_value) if source_value is not None else None,
            target_value=str(target_value) if target_value is not None else None,
            message=message,
        )

        self.db.add(result)