from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import OAuth2PasswordRequestForm
from sqlalchemy.ext.asyncio import AsyncSession
from app.core.deps import get_db, get_current_user
from app.schemas.user import UserCreate, UserResponse
from app.schemas.token import Token
from app.models.auth import User
from app.features.auth.service import register_user, authenticate_user
from app.features.audit.service import create_audit_log

router = APIRouter()


@router.post("/register", response_model=UserResponse, status_code=status.HTTP_201_CREATED)
async def register(user_in: UserCreate, db: AsyncSession = Depends(get_db)):
    """
    Register a new user account. Role defaults to 'QA Engineer'.
    """
    user = await register_user(db=db, user_in=user_in)
    # Map model attributes to response payload format
    role_names = [role.name for role in user.roles]
    return UserResponse(
        id=user.id,
        email=user.email,
        full_name=user.full_name,
        is_active=user.is_active,
        roles=role_names,
        created_at=user.created_at
    )


@router.post("/login", response_model=Token)
async def login(
    form_data: OAuth2PasswordRequestForm = Depends(), db: AsyncSession = Depends(get_db)
):
    """
    OAuth2 compatible token login, retrieve a JWT access token.
    """
    token_response = await authenticate_user(
        db=db, email=form_data.username, password=form_data.password
    )
    return token_response


@router.post("/logout", status_code=status.HTTP_200_OK)
async def logout(
    current_user: User = Depends(get_current_user), db: AsyncSession = Depends(get_db)
):
    """
    Log out the current user and write a logout audit record.
    """
    await create_audit_log(
        db=db,
        action="USER_LOGOUT",
        status="SUCCESS",
        user_id=current_user.id,
        metadata={"email": current_user.email}
    )
    return {"message": "Successfully logged out"}


@router.get("/me", response_model=UserResponse)
async def get_me(current_user: User = Depends(get_current_user)):
    """
    Retrieve authenticated user details.
    """
    role_names = [role.name for role in current_user.roles]
    return UserResponse(
        id=current_user.id,
        email=current_user.email,
        full_name=current_user.full_name,
        is_active=current_user.is_active,
        roles=role_names,
        created_at=current_user.created_at
    )
