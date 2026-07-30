from datetime import datetime
from uuid import UUID

from pydantic import BaseModel, Field


# -----------------------------------------
# Create Connection
# -----------------------------------------

class ConnectionCreate(BaseModel):
    name: str = Field(..., min_length=3, max_length=100)

    database_type: str = Field(
        ...,
        description="PostgreSQL, MySQL, SQL Server, Oracle, Snowflake",
    )

    connection_role: str = Field(
        ...,
        description="SOURCE or TARGET",
    )

    host: str = Field(..., min_length=1)

    port: int = Field(
        ...,
        ge=1,
        le=65535,
    )

    database_name: str = Field(...)

    username: str = Field(...)

    password: str = Field(...)

    project_id: UUID


# -----------------------------------------
# Update Connection
# -----------------------------------------

class ConnectionUpdate(BaseModel):
    name: str | None = Field(default=None, min_length=3, max_length=100)

    database_type: str | None = None

    connection_role: str | None = None

    host: str | None = None

    port: int | None = None

    database_name: str | None = None

    username: str | None = None

    password: str | None = None

    status: str | None = None


# -----------------------------------------
# Test Connection
# -----------------------------------------

class ConnectionTest(BaseModel):
    database_type: str

    host: str

    port: int

    database_name: str

    username: str

    password: str


# -----------------------------------------
# Test Connection Response
# -----------------------------------------

class ConnectionTestResponse(BaseModel):
    success: bool

    message: str


# -----------------------------------------
# Connection Response
# -----------------------------------------

class ConnectionResponse(BaseModel):
    id: UUID

    project_id: UUID

    name: str

    database_type: str

    connection_role: str

    host: str

    port: int

    database_name: str

    username: str

    status: str

    created_at: datetime

    updated_at: datetime

    class Config:
        from_attributes = True