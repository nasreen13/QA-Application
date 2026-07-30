"""
==========================================================
Metadata Schemas
==========================================================

Pydantic models used by the Metadata Explorer APIs.
"""

from pydantic import BaseModel
from typing import Optional


# ==========================================================
# Schema
# ==========================================================

class SchemaInfo(BaseModel):
    name: str


# ==========================================================
# Table
# ==========================================================

class TableInfo(BaseModel):
    schema: str
    name: str
    table_type: str


# ==========================================================
# Column
# ==========================================================

class ColumnInfo(BaseModel):
    name: str
    data_type: str
    nullable: bool

    max_length: Optional[int] = None

    precision: Optional[int] = None

    scale: Optional[int] = None


# ==========================================================
# Primary Key
# ==========================================================

class PrimaryKeyInfo(BaseModel):
    column_name: str


# ==========================================================
# Foreign Key
# ==========================================================

class ForeignKeyInfo(BaseModel):

    column_name: str

    foreign_schema: str

    foreign_table: str

    foreign_column: str


# ==========================================================
# Table Metadata
# ==========================================================

class TableMetadata(BaseModel):

    schema: str

    table: str

    columns: list[ColumnInfo]

    primary_keys: list[PrimaryKeyInfo]

    foreign_keys: list[ForeignKeyInfo]

    row_count: int


# ==========================================================
# Execute Query
# ==========================================================

class QueryRequest(BaseModel):
    query: str


class QueryResponse(BaseModel):
    columns: list[str]
    rows: list[list]