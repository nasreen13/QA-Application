from sqlalchemy import Column, String, DateTime, Text, ForeignKey
from sqlalchemy.orm import relationship
from app.models.base import Base


class QARun(Base):
    __tablename__ = "qa_runs"

    id = Column(String(36), primary_key=True)

    executed_at = Column(DateTime, nullable=False)

    source_connection_id = Column(String(36), nullable=False)
    target_connection_id = Column(String(36), nullable=False)

    source_schema = Column(String(100), nullable=False)
    target_schema = Column(String(100), nullable=False)

    source_table = Column(String(100), nullable=False)
    target_table = Column(String(100), nullable=False)

    overall_status = Column(String(20), nullable=False)

    results = relationship(
        "QARunResult",
        back_populates="run",
        cascade="all, delete-orphan",
    )


class QARunResult(Base):
    __tablename__ = "qa_run_results"

    id = Column(String(36), primary_key=True)

    run_id = Column(
        String(36),
        ForeignKey("qa_runs.id", ondelete="CASCADE"),
        nullable=False,
    )

    test_name = Column(String(100), nullable=False)
    status = Column(String(20), nullable=False)

    source_value = Column(Text)
    target_value = Column(Text)
    message = Column(Text)

    run = relationship(
        "QARun",
        back_populates="results",
    )