"""
==========================================================
QA Tests Schemas
==========================================================

Request and Response models for executing
Data QA validations.
"""

from typing import List, Optional

from pydantic import BaseModel
from uuid import UUID


# ==========================================================
# Individual QA Test
# ==========================================================

class AggregateValidation(BaseModel):
    enabled: bool = False
    function: str | None = None
    column: str | None = None

class ReferentialIntegrityValidation(BaseModel):
    enabled: bool = False
    parent_table: str | None = None
    parent_column: str | None = None
    child_column: str | None = None

class RandomRecordValidation(BaseModel):
    enabled: bool = False
    key_column: str | None = None
    sample_size: int = 10


class Tests(BaseModel):
    rowCount: bool = True
    duplicateCheck: bool = True
    nullCheck: bool = True
    schemaValidation: bool = True
    columnCount: bool = True
    aggregateValidation: AggregateValidation
    dataTypeValidation: bool = True
    primaryKeyValidation: bool = True
    referentialIntegrityValidation: ReferentialIntegrityValidation = (
        ReferentialIntegrityValidation()
    )
    randomRecordValidation: RandomRecordValidation = (
        RandomRecordValidation()
    )
# ==========================================================
# Execute QA Request
# ==========================================================

class RunQATestsRequest(BaseModel):

    source_connection_id: UUID
    target_connection_id: UUID

    source_schema: str
    target_schema: str

    source_table: str
    target_table: str

    tests: Tests
# ==========================================================
# Individual Test Result
# ==========================================================

class TestResult(BaseModel):

    test_name: str

    status: str

    source_value: Optional[str] = None

    target_value: Optional[str] = None

    message: str


# ==========================================================
# Execute QA Response
# ==========================================================

class RunQATestsResponse(BaseModel):

    overall_status: str

    results: List[TestResult]
