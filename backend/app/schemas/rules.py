from uuid import UUID
from pydantic import BaseModel, Field


# ======================================================
# Rule Category Schemas
# ======================================================

class RuleCategoryBase(BaseModel):
    name: str = Field(..., min_length=1, max_length=100)
    description: str | None = None


class RuleCategoryCreate(RuleCategoryBase):
    pass


class RuleCategoryResponse(RuleCategoryBase):
    id: UUID

    class Config:
        from_attributes = True


# ======================================================
# Rule Detail Schemas
# ======================================================

class RuleDetailBase(BaseModel):
    sql_template: str = Field(..., min_length=5)
    parameters: dict | None = None
    expected_result_type: str = Field(..., min_length=1, max_length=50)  # Numeric, Dataset, Boolean, Aggregate
    comparison_type: str = Field(..., min_length=1, max_length=50)  # EQUALS, GREATER_THAN, LESS_THAN, MISMATCH
    tolerance: float | None = None
    description: str | None = None


class RuleDetailCreate(RuleDetailBase):
    rule_id: UUID


class RuleDetailResponse(RuleDetailBase):
    id: UUID
    rule_id: UUID

    class Config:
        from_attributes = True


# ======================================================
# Rule Master Schemas
# ======================================================

class RuleMasterBase(BaseModel):
    rule_code: str = Field(..., min_length=1, max_length=50)
    name: str = Field(..., min_length=1, max_length=150)
    category_id: UUID
    description: str | None = None


class RuleMasterCreate(RuleMasterBase):
    pass


class RuleMasterResponse(RuleMasterBase):
    id: UUID
    category: RuleCategoryResponse | None = None
    detail: RuleDetailResponse | None = None

    class Config:
        from_attributes = True
