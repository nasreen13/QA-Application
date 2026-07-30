import pytest
import uuid
import asyncio
from httpx import AsyncClient, ASGITransport
from sqlalchemy.future import select
from app.main import app
from app.core.database import AsyncSessionLocal
from app.models.auth import User
from app.models.audit import AuditLog


@pytest.fixture(scope="session")
def event_loop():
    """Create an instance of the default event loop for the session."""
    loop = asyncio.get_event_loop_policy().new_event_loop()
    yield loop
    loop.close()


import pytest_asyncio

@pytest_asyncio.fixture
async def async_client():
    """
    HTTPX AsyncClient fixture configured to test the FastAPI app.
    """
    async with AsyncClient(
        transport=ASGITransport(app=app), base_url="http://test"
    ) as client:
        yield client


@pytest.mark.asyncio
async def test_auth_and_auditing_flow(async_client):
    """
    Test registration, login, protected endpoint, and verify audit logging.
    """
    # 1. Define a unique email for testing
    unique_email = f"test_{uuid.uuid4().hex[:6]}@example.com"
    register_payload = {
        "email": unique_email,
        "password": "TestPassword123!",
        "full_name": "QA Specialist Test"
    }

    # 2. Test User Registration
    reg_response = await async_client.post("/api/v1/auth/register", json=register_payload)
    assert reg_response.status_code == 201
    reg_json = reg_response.json()
    assert reg_json["email"] == unique_email
    assert "QA Engineer" in reg_json["roles"]

    # 3. Verify Registration Audit Log is in Database
    async with AsyncSessionLocal() as session:
        result = await session.execute(
            select(AuditLog).where(
                AuditLog.action == "USER_REGISTER",
                AuditLog.status == "SUCCESS",
                AuditLog.user_id == uuid.UUID(reg_json["id"])
            )
        )
        audit_entry = result.scalars().first()
        assert audit_entry is not None
        assert audit_entry.metadata_["email"] == unique_email

    # 4. Test User Login
    login_payload = {
        "username": unique_email,
        "password": "TestPassword123!"
    }
    login_response = await async_client.post(
        "/api/v1/auth/login", data=login_payload
    )
    assert login_response.status_code == 200
    token_json = login_response.json()
    assert "access_token" in token_json
    assert token_json["roles"] == ["QA Engineer"]
    
    token = token_json["access_token"]
    headers = {"Authorization": f"Bearer {token}"}

    # 5. Verify Login Audit Log is in Database
    async with AsyncSessionLocal() as session:
        result = await session.execute(
            select(AuditLog).where(
                AuditLog.action == "USER_LOGIN",
                AuditLog.status == "SUCCESS",
                AuditLog.user_id == uuid.UUID(reg_json["id"])
            )
        )
        login_audit = result.scalars().first()
        assert login_audit is not None

    # 6. Test Protected Route Access (Valid Token)
    protected_response = await async_client.get(
        "/api/v1/protected", headers=headers
    )
    assert protected_response.status_code == 200
    protected_json = protected_response.json()
    assert "Access granted" in protected_json["message"]
    assert protected_json["user"]["email"] == unique_email

    # 7. Test Protected Route Access (Invalid Token)
    bad_headers = {"Authorization": "Bearer InvalidTokenMock"}
    bad_response = await async_client.get(
        "/api/v1/protected", headers=bad_headers
    )
    assert bad_response.status_code == 401

    # 8. Test Retrieve Audit Logs API Endpoint
    audit_api_response = await async_client.get(
        "/api/v1/audit-logs", headers=headers
    )
    assert audit_api_response.status_code == 200
    logs_list = audit_api_response.json()
    assert len(logs_list) >= 2  # At least our register and login events
    
    # Verify events are in response
    actions = [log["action"] for log in logs_list]
    assert "USER_REGISTER" in actions
    assert "USER_LOGIN" in actions

    # 9. Test User Logout
    logout_response = await async_client.post(
        "/api/v1/auth/logout", headers=headers
    )
    assert logout_response.status_code == 200
    
    # Verify Logout Audit Log is in Database
    async with AsyncSessionLocal() as session:
        result = await session.execute(
            select(AuditLog).where(
                AuditLog.action == "USER_LOGOUT",
                AuditLog.status == "SUCCESS",
                AuditLog.user_id == uuid.UUID(reg_json["id"])
            )
        )
        logout_audit = result.scalars().first()
        assert logout_audit is not None
