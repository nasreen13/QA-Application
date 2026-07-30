import os
import sys
import asyncio
from logging.config import fileConfig

# ======================================================
# Add project root to Python path
# ======================================================

BASE_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))

if BASE_DIR not in sys.path:
    sys.path.insert(0, BASE_DIR)

# ======================================================
# Alembic Imports
# ======================================================

from alembic import context
from sqlalchemy import pool
from sqlalchemy.ext.asyncio import async_engine_from_config

# ======================================================
# Application Imports
# ======================================================

from app.core.config import settings

from app.models.base import Base

# Authentication
from app.models.auth import User, Role, user_roles

# Audit
from app.models.audit import AuditLog

# Project
from app.models.project import Project, ProjectMember

# Connections
from app.models.connection import Connection

# Rules
from app.models.rules import (
    RuleCategory,
    RuleMaster,
    RuleDetail,
)

# Execution
from app.models.execution import Execution

# ======================================================
# Alembic Configuration
# ======================================================

config = context.config

if config.config_file_name is not None:
    fileConfig(config.config_file_name)

target_metadata = Base.metadata


# ======================================================
# Offline Migration
# ======================================================

def run_migrations_offline() -> None:
    """
    Run migrations in offline mode.
    """

    context.configure(
        url=settings.ASYNC_DATABASE_URL,
        target_metadata=target_metadata,
        literal_binds=True,
        dialect_opts={"paramstyle": "named"},
        compare_type=True,
    )

    with context.begin_transaction():
        context.run_migrations()


# ======================================================
# Online Migration
# ======================================================

def do_run_migrations(connection):
    context.configure(
        connection=connection,
        target_metadata=target_metadata,
        compare_type=True,
    )

    with context.begin_transaction():
        context.run_migrations()


async def run_migrations_online() -> None:
    configuration = config.get_section(config.config_ini_section)

    configuration["sqlalchemy.url"] = settings.ASYNC_DATABASE_URL

    connectable = async_engine_from_config(
        configuration,
        prefix="sqlalchemy.",
        poolclass=pool.NullPool,
    )

    async with connectable.connect() as connection:
        await connection.run_sync(do_run_migrations)

    await connectable.dispose()


# ======================================================
# Entry Point
# ======================================================

if context.is_offline_mode():
    run_migrations_offline()
else:
    asyncio.run(run_migrations_online())