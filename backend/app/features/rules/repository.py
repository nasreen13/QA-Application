from uuid import UUID
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.rules import RuleCategory, RuleMaster, RuleDetail


class RuleRepository:

    # ======================================================
    # Rule Category Repository Methods
    # ======================================================

    @staticmethod
    async def create_category(
        db: AsyncSession,
        category: RuleCategory,
    ) -> RuleCategory:
        db.add(category)
        await db.commit()
        await db.refresh(category)
        return category

    @staticmethod
    async def get_all_categories(
        db: AsyncSession,
    ) -> list[RuleCategory]:
        result = await db.execute(select(RuleCategory))
        return list(result.scalars().all())

    @staticmethod
    async def get_category_by_id(
        db: AsyncSession,
        category_id: UUID,
    ) -> RuleCategory | None:
        result = await db.execute(
            select(RuleCategory).where(RuleCategory.id == category_id)
        )
        return result.scalar_one_or_none()

    @staticmethod
    async def get_category_by_name(
        db: AsyncSession,
        name: str,
    ) -> RuleCategory | None:
        result = await db.execute(
            select(RuleCategory).where(RuleCategory.name == name)
        )
        return result.scalar_one_or_none()

    # ======================================================
    # Rule Master Repository Methods
    # ======================================================

    @staticmethod
    async def create_rule(
        db: AsyncSession,
        rule: RuleMaster,
    ) -> RuleMaster:
        db.add(rule)
        await db.commit()
        await db.refresh(rule)
        return rule

    @staticmethod
    async def get_all_rules(
        db: AsyncSession,
        category_id: UUID | None = None,
    ) -> list[RuleMaster]:
        stmt = select(RuleMaster)
        if category_id:
            stmt = stmt.where(RuleMaster.category_id == category_id)
        result = await db.execute(stmt)
        return list(result.scalars().all())

    @staticmethod
    async def get_rule_by_id(
        db: AsyncSession,
        rule_id: UUID,
    ) -> RuleMaster | None:
        result = await db.execute(
            select(RuleMaster).where(RuleMaster.id == rule_id)
        )
        return result.scalar_one_or_none()

    @staticmethod
    async def get_rule_by_code(
        db: AsyncSession,
        rule_code: str,
    ) -> RuleMaster | None:
        result = await db.execute(
            select(RuleMaster).where(RuleMaster.rule_code == rule_code)
        )
        return result.scalar_one_or_none()

    # ======================================================
    # Rule Detail Repository Methods
    # ======================================================

    @staticmethod
    async def create_detail(
        db: AsyncSession,
        detail: RuleDetail,
    ) -> RuleDetail:
        db.add(detail)
        await db.commit()
        await db.refresh(detail)
        return detail

    @staticmethod
    async def get_detail_by_rule_id(
        db: AsyncSession,
        rule_id: UUID,
    ) -> RuleDetail | None:
        result = await db.execute(
            select(RuleDetail).where(RuleDetail.rule_id == rule_id)
        )
        return result.scalar_one_or_none()

    @staticmethod
    async def update(
        db: AsyncSession,
        entity,
    ):
        await db.commit()
        await db.refresh(entity)
        return entity
