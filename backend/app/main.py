from fastapi import FastAPI, Depends
from fastapi.middleware.cors import CORSMiddleware

from app.core.config import settings
from app.core.logging import setup_logging, logger
from app.core.deps import get_current_user

from app.models.auth import User

from app.features.metadata.router import router as metadata_router
from app.features.auth.router import router as auth_router
from app.features.audit.router import router as audit_router
from app.features.projects.router import router as project_router
from app.features.connections.router import router as connection_router
from app.features.rules.router import router as rules_router
from app.features.execution.router import router as execution_router
from app.features.qa_tests.router import router as qa_tests_router
from app.features.test_execution.router import router as test_execution_router
from app.features.reports.router import router as reports_router

# Initialize logging
setup_logging()
logger.info("Initializing FastAPI Application...")


app = FastAPI(
    title=settings.PROJECT_NAME,
    version="1.1.0",
    openapi_url=f"{settings.API_V1_STR}/openapi.json",
)


# CORS Configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://localhost:5174",
        "http://127.0.0.1:5173",
        "http://127.0.0.1:5174",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ============================
# Register API Routers
# ============================

app.include_router(
    auth_router,
    prefix=f"{settings.API_V1_STR}/auth",
    tags=["Authentication"],
)

app.include_router(
    audit_router,
    prefix=f"{settings.API_V1_STR}/audit-logs",
    tags=["Audit Logging"],
)

app.include_router(
    project_router,
    prefix=f"{settings.API_V1_STR}/projects",
    tags=["Projects"],
)

app.include_router(
    connection_router,
    prefix=f"{settings.API_V1_STR}/connections",
    tags=["Connections"],
)

app.include_router(
    rules_router,
    prefix=f"{settings.API_V1_STR}/rules",
    tags=["Rule Library"],
)

app.include_router(
    metadata_router,
    prefix=f"{settings.API_V1_STR}/metadata",
    tags=["Metadata Explorer"],
)

app.include_router(
    qa_tests_router,
    prefix=f"{settings.API_V1_STR}/qa-tests",
    tags=["QA Tests"],
)

app.include_router(execution_router)

app.include_router(
    test_execution_router,
    prefix=f"{settings.API_V1_STR}",
)

app.include_router(execution_router)

app.include_router(
    reports_router,
    prefix=f"{settings.API_V1_STR}",
)


# ============================
# System Endpoints
# ============================

@app.get("/health", tags=["System"])
def health_check():
    """
    Health check endpoint.
    """
    return {
        "status": "healthy",
        "service": settings.PROJECT_NAME,
        "version": "1.1.0",
    }


@app.get(f"{settings.API_V1_STR}/protected", tags=["System"])
def test_protected_route(
    current_user: User = Depends(get_current_user),
):
    """
    Protected endpoint to verify JWT authentication.
    """
    return {
        "message": "Access granted. JWT authentication verified successfully.",
        "user": {
            "email": current_user.email,
            "full_name": current_user.full_name,
            "roles": [role.name for role in current_user.roles],
        },
    }