import uuid
from sqlalchemy import ForeignKey, String, Text, Float, JSON
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.models.base import Base


class RuleCategory(Base):
    __tablename__ = "rule_category"

    id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        primary_key=True,
        default=uuid.uuid4,
    )

    name: Mapped[str] = mapped_column(
        String(100),
        nullable=False,
        unique=True,
    )

    description: Mapped[str | None] = mapped_column(
        Text,
        nullable=True,
    )

    # Relationships
    rules: Mapped[list["RuleMaster"]] = relationship(
        "RuleMaster",
        back_populates="category",
        cascade="all, delete-orphan",
    )

    def __repr__(self) -> str:
        return f"<RuleCategory name={self.name}>"


class RuleMaster(Base):
    __tablename__ = "rule_master"

    id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        primary_key=True,
        default=uuid.uuid4,
    )

    rule_code: Mapped[str] = mapped_column(
        String(50),
        nullable=False,
        unique=True,
    )

    name: Mapped[str] = mapped_column(
        String(150),
        nullable=False,
    )

    category_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("rule_category.id", ondelete="CASCADE"),
        nullable=False,
    )

    description: Mapped[str | None] = mapped_column(
        Text,
        nullable=True,
    )

    # Relationships
    category: Mapped[RuleCategory] = relationship(
        "RuleCategory",
        back_populates="rules",
        lazy="selectin",
    )

    detail: Mapped["RuleDetail | None"] = relationship(
        "RuleDetail",
        back_populates="rule",
        uselist=False,
        cascade="all, delete-orphan",
        lazy="selectin",
    )

    def __repr__(self) -> str:
        return f"<RuleMaster code={self.rule_code} name={self.name}>"


class RuleDetail(Base):
    __tablename__ = "rule_detail"

    id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        primary_key=True,
        default=uuid.uuid4,
    )

    rule_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("rule_master.id", ondelete="CASCADE"),
        unique=True,
        nullable=False,
    )

    sql_template: Mapped[str] = mapped_column(
        Text,
        nullable=False,
    )

    parameters: Mapped[dict | None] = mapped_column(
        JSON,
        nullable=True,
    )

    expected_result_type: Mapped[str] = mapped_column(
        String(50),
        nullable=False,
    )

    comparison_type: Mapped[str] = mapped_column(
        String(50),
        nullable=False,
    )

    tolerance: Mapped[float | None] = mapped_column(
        Float,
        nullable=True,
    )

    description: Mapped[str | None] = mapped_column(
        Text,
        nullable=True,
    )

    # Relationships
    rule: Mapped[RuleMaster] = relationship(
        "RuleMaster",
        back_populates="detail",
    )

    def __repr__(self) -> str:
        return f"<RuleDetail rule_id={self.rule_id}>"
