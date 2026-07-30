import uuid
from typing import Any, Dict, Optional
from sqlalchemy.ext.asyncio import AsyncSession
from app.models.audit import AuditLog


async def create_audit_log(
    db: AsyncSession,
    action: str,
    status: str,
    user_id: Optional[uuid.UUID] = None,
    project_id: Optional[uuid.UUID] = None,
    entity_type: Optional[str] = None,
    entity_id: Optional[str] = None,
    metadata: Optional[Dict[str, Any]] = None,
) -> AuditLog:
    """
    Creates and records an audit log entry in the database.
    """
    log_entry = AuditLog(
        action=action,
        status=status,
        user_id=user_id,
        project_id=project_id,
        entity_type=entity_type,
        entity_id=entity_id,
        metadata_=metadata
    )
    db.add(log_entry)
    # We do a flush instead of full commit to allow routing controllers to commit 
    # all transaction steps together
    await db.flush()
    return log_entry
