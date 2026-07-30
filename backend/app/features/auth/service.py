import uuid
from typing import Optional
from fastapi import HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from app.core.security import verify_password, get_password_hash, create_access_token
from app.models.auth import User, Role
from app.schemas.user import UserCreate
from app.schemas.token import Token
from app.features.audit.service import create_audit_log


async def register_user(db: AsyncSession, user_in: UserCreate) -> User:
    """
    Register a new user with the default role of 'QA Engineer'.
    """
    # 1. Check if user already exists
    result = await db.execute(select(User).where(User.email == user_in.email))
    existing_user = result.scalars().first()
    if existing_user:
        await create_audit_log(
            db=db,
            action="USER_REGISTER",
            status="FAILED",
            metadata={"email": user_in.email, "reason": "Email already registered"}
        )
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="The user with this email already exists in the system.",
        )

    # 2. Retrieve the default QA Engineer role
    result_role = await db.execute(select(Role).where(Role.name == "QA Engineer"))
    qa_role = result_role.scalars().first()
    if not qa_role:
        # Fallback in case roles are not seeded (useful in test runs)
        qa_role = Role(name="QA Engineer", description="Default QA Engineer Role")
        db.add(qa_role)
        await db.flush()

    # 3. Hash password and build User object
    hashed_password = get_password_hash(user_in.password)
    new_user = User(
        email=user_in.email,
        hashed_password=hashed_password,
        full_name=user_in.full_name,
        is_active=True
    )
    new_user.roles.append(qa_role)
    db.add(new_user)
    await db.flush()

    # 4. Write audit log
    await create_audit_log(
        db=db,
        action="USER_REGISTER",
        status="SUCCESS",
        user_id=new_user.id,
        metadata={"email": new_user.email}
    )

    return new_user


async def authenticate_user(
    db: AsyncSession, email: str, password: str
) -> Token:
    """
    Authenticate a user by verifying their password and return a JWT access token.
    """
    # 1. Fetch user by email
    result = await db.execute(select(User).where(User.email == email))
    user = result.scalars().first()

    if not user or not verify_password(password, user.hashed_password):
        # Write failure audit log
        await create_audit_log(
            db=db,
            action="LOGIN_FAILED",
            status="FAILED",
            metadata={"email": email, "reason": "Invalid credentials"}
        )
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Incorrect email or password",
        )

    if not user.is_active:
        await create_audit_log(
            db=db,
            action="LOGIN_FAILED",
            status="FAILED",
            user_id=user.id,
            metadata={"email": email, "reason": "User is deactivated"}
        )
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="User accounts are deactivated. Contact Admin.",
        )

    # 2. Retrieve user roles
    roles = [role.name for role in user.roles]

    # 3. Create access token
    access_token = create_access_token(subject=user.id, roles=roles)

    # 4. Write success audit log
    await create_audit_log(
        db=db,
        action="USER_LOGIN",
        status="SUCCESS",
        user_id=user.id,
        metadata={"email": user.email}
    )

    # 5. Return token response
    return Token(
        access_token=access_token,
        token_type="bearer",
        roles=roles,
        user_id=str(user.id),
        full_name=user.full_name,
        email=user.email
    )
