"""
==========================================================
Test Execution Schemas
==========================================================
"""

from datetime import datetime
from typing import List

from pydantic import BaseModel


class ExecutionSummary(BaseModel):
    id: str
    executed_at: datetime

    source_schema: str
    target_schema: str

    source_table: str
    target_table: str

    overall_status: str


class ExecutionResult(BaseModel):
    id: str
    test_name: str
    status: str

    source_value: str | None = None
    target_value: str | None = None

    message: str


class ExecutionDetails(BaseModel):
    run: ExecutionSummary
    results: List[ExecutionResult]