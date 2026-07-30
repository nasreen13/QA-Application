import uuid
from datetime import datetime

from sqlalchemy import (
    String,
    ForeignKey,
    DateTime,
    Text,
    JSON,
)
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import (
    Mapped,
    mapped_column,
    relationship,
)

from app.models.base import Base


class Execution(Base):
    __tablename__ = "execution"

    id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        primary_key=True,
        default=uuid.uuid4,
    )

    # ======================================================
    # Project
    # ======================================================

    project_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("projects.id", ondelete="CASCADE"),
        nullable=False,
    )

    # ======================================================
    # Rule
    # ======================================================

    rule_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("rule_master.id", ondelete="CASCADE"),
        nullable=False,
    )

    # ======================================================
    # Source & Target Connections
    # ======================================================

    source_connection_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("connections.id", ondelete="CASCADE"),
        nullable=False,
    )

    target_connection_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("connections.id", ondelete="CASCADE"),
        nullable=False,
    )

    # ======================================================
    # Source & Target Tables
    # ======================================================

    source_table: Mapped[str] = mapped_column(
        String(200),
        nullable=False,
    )

    target_table: Mapped[str] = mapped_column(
        String(200),
        nullable=False,
    )

    # ======================================================
    # Dynamic Parameters
    # ======================================================

    parameters: Mapped[dict | None] = mapped_column(
        JSON,
        nullable=True,
    )

    # ======================================================
    # Execution Status
    # ======================================================

    status: Mapped[str] = mapped_column(
        String(20),
        nullable=False,
        default="PENDING",
    )

    # ======================================================
    # Validation Results
    # ======================================================

    source_result: Mapped[str | None] = mapped_column(
        Text,
        nullable=True,
    )

    target_result: Mapped[str | None] = mapped_column(
        Text,
        nullable=True,
    )

    comparison_result: Mapped[str | None] = mapped_column(
        Text,
        nullable=True,
    )

    # ======================================================
    # Execution Timestamp
    # ======================================================

    executed_at: Mapped[datetime] = mapped_column(
        DateTime,
        default=datetime.utcnow,
        nullable=False,
    )

    # ======================================================
    # Relationships
    # ======================================================

    project = relationship(
        "Project",
        lazy="selectin",
    )

    rule = relationship(
        "RuleMaster",
        lazy="selectin",
    )

    source_connection = relationship(
        "Connection",
        foreign_keys=[source_connection_id],
        lazy="selectin",
    )

    target_connection = relationship(
        "Connection",
        foreign_keys=[target_connection_id],
        lazy="selectin",
    )

    def __repr__(self) -> str:
        return (
            f"<Execution "
            f"id={self.id} "
            f"status={self.status} "
            f"source_table={self.source_table} "
            f"target_table={self.target_table}>"
        )