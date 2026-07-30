from uuid import UUID
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db
from app.features.rules.service import RuleService
from app.schemas.rules import RuleCategoryResponse, RuleMasterResponse

router = APIRouter()


@router.get(
    "/categories",
    response_model=list[RuleCategoryResponse],
    summary="Get all rule categories",
)
async def get_categories(
    db: AsyncSession = Depends(get_db),
):
    return await RuleService.get_categories(db)


@router.get(
    "",
    response_model=list[RuleMasterResponse],
    summary="Get all rules",
)
async def get_rules(
    category_id: UUID | None = None,
    db: AsyncSession = Depends(get_db),
):
    return await RuleService.get_rules(db, category_id=category_id)


@router.get(
    "/{rule_code}",
    response_model=RuleMasterResponse,
    summary="Get rule by its standard code",
)
async def get_rule_by_code(
    rule_code: str,
    db: AsyncSession = Depends(get_db),
):
    rule = await RuleService.get_rule_by_code(db, rule_code)
    if not rule:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Rule with code {rule_code} not found",
        )
    return rule


@router.post(
    "/seed",
    status_code=status.HTTP_201_CREATED,
    summary="Seed global rule categories and standard templates",
)
async def seed_rules(
    db: AsyncSession = Depends(get_db),
):
    results = await RuleService.seed_rules(db)
    return {
        "message": "Global rules seeded successfully.",
        **results
    }
