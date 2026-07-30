"""create_execution_history_tables

Revision ID: fae9771ad87f
Revises: 0db678ed2d2b
Create Date: 2026-07-29 16:47:46.929277

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision: str = 'fae9771ad87f'
down_revision: Union[str, None] = '0db678ed2d2b'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None

def upgrade() -> None:

    op.create_table(
        "qa_runs",

        sa.Column("id", sa.String(36), primary_key=True),

        sa.Column(
            "executed_at",
            sa.DateTime(),
            nullable=False,
        ),

        sa.Column(
            "source_connection_id",
            sa.String(36),
            nullable=False,
        ),

        sa.Column(
            "target_connection_id",
            sa.String(36),
            nullable=False,
        ),

        sa.Column(
            "source_schema",
            sa.String(100),
            nullable=False,
        ),

        sa.Column(
            "target_schema",
            sa.String(100),
            nullable=False,
        ),

        sa.Column(
            "source_table",
            sa.String(100),
            nullable=False,
        ),

        sa.Column(
            "target_table",
            sa.String(100),
            nullable=False,
        ),

        sa.Column(
            "overall_status",
            sa.String(20),
            nullable=False,
        ),
    )

    op.create_table(
        "qa_run_results",

        sa.Column("id", sa.String(36), primary_key=True),

        sa.Column(
            "run_id",
            sa.String(36),
            sa.ForeignKey("qa_runs.id", ondelete="CASCADE"),
            nullable=False,
        ),

        sa.Column(
            "test_name",
            sa.String(100),
            nullable=False,
        ),

        sa.Column(
            "status",
            sa.String(20),
            nullable=False,
        ),

        sa.Column(
            "source_value",
            sa.Text(),
        ),

        sa.Column(
            "target_value",
            sa.Text(),
        ),

        sa.Column(
            "message",
            sa.Text(),
        ),
    )


def downgrade() -> None:

    op.drop_table("qa_run_results")
    op.drop_table("qa_runs")