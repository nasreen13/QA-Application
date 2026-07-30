import pytest
import uuid
from sqlalchemy.future import select

from app.core.database import AsyncSessionLocal
from app.models.rules import RuleCategory, RuleMaster, RuleDetail
from app.tests.test_auth import async_client, event_loop


@pytest.mark.asyncio
async def test_rule_library_flow(async_client):
    """
    Tests seeding, listing categories, listing rules, and fetching a rule by its code.
    """
    # 1. Trigger the Seed Endpoint
    seed_res = await async_client.post("/api/v1/rules/seed")
    assert seed_res.status_code == 201
    seed_json = seed_res.json()
    assert "seeded_categories" in seed_json
    assert "seeded_rules" in seed_json
    assert seed_json["seeded_categories"] == 6

    # 2. Test Get Categories Endpoint
    cat_res = await async_client.get("/api/v1/rules/categories")
    assert cat_res.status_code == 200
    categories = cat_res.json()
    assert len(categories) == 6
    cat_names = [c["name"] for c in categories]
    assert "Reconciliation" in cat_names
    assert "Integrity" in cat_names

    # 3. Test Get Rules Endpoint
    rules_res = await async_client.get("/api/v1/rules")
    assert rules_res.status_code == 200
    rules = rules_res.json()
    assert len(rules) >= 10
    rule_codes = [r["rule_code"] for r in rules]
    assert "R001" in rule_codes
    assert "R002" in rule_codes

    # Verify R001 structure
    r001 = next(r for r in rules if r["rule_code"] == "R001")
    assert r001["name"] == "Row Count Check"
    assert r001["category"] is not None
    assert r001["category"]["name"] == "Reconciliation"
    assert r001["detail"] is not None
    assert r001["detail"]["expected_result_type"] == "Numeric"
    assert r001["detail"]["comparison_type"] == "EQUALS"

    # 4. Test Get Rule by Code Endpoint
    r002_res = await async_client.get("/api/v1/rules/R002")
    assert r002_res.status_code == 200
    r002_json = r002_res.json()
    assert r002_json["rule_code"] == "R002"
    assert r002_json["name"] == "Duplicate Check"
    assert r002_json["category"]["name"] == "Integrity"
    assert r002_json["detail"]["expected_result_type"] == "Dataset"
    assert r002_json["detail"]["comparison_type"] == "MISMATCH"

    # 5. Verify database records manually through session
    async with AsyncSessionLocal() as session:
        # Check rule details
        stmt = select(RuleDetail).join(RuleMaster).where(RuleMaster.rule_code == "R001")
        result = await session.execute(stmt)
        detail = result.scalar_one_or_none()
        assert detail is not None
        assert "COUNT(*)" in detail.sql_template
