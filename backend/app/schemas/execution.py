from uuid import UUID
from datetime import datetime
from typing import Any

from pydantic import BaseModel, Field


# ======================================================
# Execution Create
# ======================================================

class ExecutionCreate(BaseModel):
    project_id: UUID
    rule_id: UUID

    source_connection_id: UUID
    target_connection_id: UUID

    source_table: str = Field(
        ...,
        min_length=1,
        max_length=200,
    )

    target_table: str = Field(
        ...,
        min_length=1,
        max_length=200,
    )

    # Dynamic parameters required by different rules
    parameters: dict[str, Any] | None = Field(
        default_factory=dict,
        description="Dynamic parameters for rule execution",
    )


# ======================================================
# Execution Response
# ======================================================

class ExecutionResponse(BaseModel):
    id: UUID

    project_id: UUID
    rule_id: UUID

    source_connection_id: UUID
    target_connection_id: UUID

    source_table: str
    target_table: str

    status: str

    source_result: str | None = None
    target_result: str | None = None
    comparison_result: str | None = None

    parameters: dict[str, Any] | None = None

    executed_at: datetime

    class Config:
        from_attributes = True