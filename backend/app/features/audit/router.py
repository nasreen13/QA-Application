from typing import List
from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from app.core.deps import get_db, require_roles
from app.schemas.audit import AuditLogResponse
from app.models.audit import AuditLog
from app.models.auth import User

router = APIRouter()


@router.get("", response_model=List[AuditLogResponse])
async def get_audit_logs(
    db: AsyncSession = Depends(get_db),
    # Only allow Admin, QA Engineer, or Data Analyst roles to read audit logs
    current_user: User = Depends(require_roles(["Admin", "QA Engineer", "Data Analyst"]))
):
    """
    Retrieve all platform audit logs (most recent first).
    """
    # Join AuditLog with User to fetch emails dynamically
    query = (
        select(AuditLog, User.email.label("user_email"))
        .outerjoin(User, AuditLog.user_id == User.id)
        .order_by(AuditLog.timestamp.desc())
    )
    result = await db.execute(query)
    
    logs = []
    for row in result.all():
        log_obj, email = row
        logs.append(
            AuditLogResponse(
                id=log_obj.id,
                project_id=log_obj.project_id,
                user_id=log_obj.user_id,
                user_email=email,
                action=log_obj.action,
                entity_type=log_obj.entity_type,
                entity_id=log_obj.entity_id,
                status=log_obj.status,
                timestamp=log_obj.timestamp,
                metadata=log_obj.metadata_
            )
        )
    return logs
