from uuid import UUID, uuid4
from sqlalchemy.ext.asyncio import AsyncSession

from app.features.rules.repository import RuleRepository
from app.models.rules import RuleCategory, RuleMaster, RuleDetail
from app.schemas.rules import RuleCategoryCreate, RuleMasterCreate, RuleDetailCreate


class RuleService:

    @staticmethod
    async def get_categories(db: AsyncSession) -> list[RuleCategory]:
        return await RuleRepository.get_all_categories(db)

    @staticmethod
    async def get_rules(db: AsyncSession, category_id: UUID | None = None) -> list[RuleMaster]:
        return await RuleRepository.get_all_rules(db, category_id=category_id)

    @staticmethod
    async def get_rule_by_code(db: AsyncSession, rule_code: str) -> RuleMaster | None:
        return await RuleRepository.get_rule_by_code(db, rule_code)

    @staticmethod
    async def get_rule_by_id(db: AsyncSession, rule_id: UUID) -> RuleMaster | None:
        return await RuleRepository.get_rule_by_id(db, rule_id)

    @staticmethod
    async def seed_rules(db: AsyncSession) -> dict[str, int]:
        """
        Seeds standard Rule Categories, Rules (R001 - R010), and their Details/Templates.
        """
        # 1. Define standard Categories
        categories_data = [
            {"name": "Reconciliation", "description": "Row count and aggregation level validation between tables."},
            {"name": "Integrity", "description": "Primary Key, Foreign Key, and duplicate record validation."},
            {"name": "Completeness", "description": "Checking for missing values, null values, or defaults."},
            {"name": "Comparison", "description": "Record-by-record and column-by-column detailed value comparisons."},
            {"name": "Schema", "description": "Database schema, table definition, and data type compliance validation."},
            {"name": "Business Rule", "description": "Custom logical expressions and business constraint validation."},
        ]

        categories_map = {}
        for cat_data in categories_data:
            existing = await RuleRepository.get_category_by_name(db, cat_data["name"])
            if not existing:
                cat = RuleCategory(
                    id=uuid4(),
                    name=cat_data["name"],
                    description=cat_data["description"]
                )
                await RuleRepository.create_category(db, cat)
                categories_map[cat_data["name"]] = cat
            else:
                categories_map[cat_data["name"]] = existing

        # 2. Define standard rules and their SQL details
        rules_data = [
            {
                "code": "R001",
                "name": "Row Count Check",
                "category": "Reconciliation",
                "description": "Compares total records between source and target tables.",
                "detail": {
                    "sql_template": "SELECT COUNT(*) AS row_count FROM {table}",
                    "parameters": {},
                    "expected_result_type": "Numeric",
                    "comparison_type": "EQUALS",
                    "tolerance": 0.0,
                    "description": "Compares row count on source and target tables."
                }
            },
            {
                "code": "R002",
                "name": "Duplicate Check",
                "category": "Integrity",
                "description": "Identifies records with duplicate values in primary or key columns.",
                "detail": {
                    "sql_template": "SELECT {column}, COUNT(*) AS dup_count FROM {table} GROUP BY {column} HAVING COUNT(*) > 1",
                    "parameters": {"column": "Name of the column(s) to check for duplicates"},
                    "expected_result_type": "Dataset",
                    "comparison_type": "MISMATCH",
                    "tolerance": 0.0,
                    "description": "Aggregates by column and returns rows where count is greater than 1."
                }
            },
            {
                "code": "R003",
                "name": "Null Check",
                "category": "Completeness",
                "description": "Checks the quantity of NULL values in a column.",
                "detail": {
                    "sql_template": "SELECT COUNT(*) AS null_count FROM {table} WHERE {column} IS NULL",
                    "parameters": {"column": "Column to evaluate for nulls"},
                    "expected_result_type": "Numeric",
                    "comparison_type": "EQUALS",
                    "tolerance": 0.0,
                    "description": "Counts null entries in a column."
                }
            },
            {
                "code": "R004",
                "name": "Aggregate Check",
                "category": "Reconciliation",
                "description": "Compares summary values (SUM, AVG, MIN, MAX) for a specific column.",
                "detail": {
                    "sql_template": "SELECT {agg_func}({column}) AS agg_val FROM {table}",
                    "parameters": {
                        "column": "Numeric column to aggregate",
                        "agg_func": "Aggregation function e.g. SUM, AVG, MIN, MAX"
                    },
                    "expected_result_type": "Numeric",
                    "comparison_type": "EQUALS",
                    "tolerance": 0.0,
                    "description": "Calculates the specified aggregate function on a column."
                }
            },
            {
                "code": "R005",
                "name": "Primary Key Validation",
                "category": "Integrity",
                "description": "Validates uniqueness and non-nullability of primary key columns.",
                "detail": {
                    "sql_template": "SELECT {column}, COUNT(*) AS pk_count FROM {table} GROUP BY {column} HAVING COUNT(*) > 1 OR {column} IS NULL",
                    "parameters": {"column": "Primary Key column to validate"},
                    "expected_result_type": "Dataset",
                    "comparison_type": "MISMATCH",
                    "tolerance": 0.0,
                    "description": "Returns records where the primary key is duplicated or null."
                }
            },
            {
                "code": "R006",
                "name": "Foreign Key Validation",
                "category": "Integrity",
                "description": "Finds orphan records in a child table that do not map to parent table.",
                "detail": {
                    "sql_template": "SELECT child.{child_column} FROM {child_table} child LEFT JOIN {parent_table} parent ON child.{child_column} = parent.{parent_column} WHERE parent.{parent_column} IS NULL AND child.{child_column} IS NOT NULL",
                    "parameters": {
                        "child_table": "Child table containing the FK",
                        "child_column": "FK column in child table",
                        "parent_table": "Parent referenced table",
                        "parent_column": "PK column in parent table"
                    },
                    "expected_result_type": "Dataset",
                    "comparison_type": "MISMATCH",
                    "tolerance": 0.0,
                    "description": "Returns child key values that have no match in the parent table."
                }
            },
            {
                "code": "R007",
                "name": "Column Comparison",
                "category": "Comparison",
                "description": "Compares column values row-by-row between source and target tables.",
                "detail": {
                    "sql_template": "SELECT s.{key_column}, s.{source_column} AS source_val, t.{target_column} AS target_val FROM {source_table} s JOIN {target_table} t ON s.{key_column} = t.{key_column} WHERE s.{source_column} <> t.{target_column} OR (s.{source_column} IS NULL AND t.{target_column} IS NOT NULL) OR (s.{source_column} IS NOT NULL AND t.{target_column} IS NULL)",
                    "parameters": {
                        "key_column": "Unique key column for joining",
                        "source_table": "Source table name",
                        "source_column": "Source column name",
                        "target_table": "Target table name",
                        "target_column": "Target column name"
                    },
                    "expected_result_type": "Dataset",
                    "comparison_type": "MISMATCH",
                    "tolerance": 0.0,
                    "description": "Queries mismatched values after joining on key columns."
                }
            },
            {
                "code": "R008",
                "name": "Date Validation",
                "category": "Business Rule",
                "description": "Finds dates outside of a valid business calendar range.",
                "detail": {
                    "sql_template": "SELECT COUNT(*) AS invalid_count FROM {table} WHERE {column} > {end_date} OR {column} < {start_date}",
                    "parameters": {
                        "column": "Date column to check",
                        "start_date": "Lower bound date threshold",
                        "end_date": "Upper bound date threshold"
                    },
                    "expected_result_type": "Numeric",
                    "comparison_type": "EQUALS",
                    "tolerance": 0.0,
                    "description": "Counts records where date is out of range."
                }
            },
            {
                "code": "R009",
                "name": "Data Type Validation",
                "category": "Schema",
                "description": "Compares columns and database types of target and source tables.",
                "detail": {
                    "sql_template": "SELECT column_name, data_type FROM information_schema.columns WHERE table_name = '{table}' ORDER BY column_name",
                    "parameters": {"table": "Name of the table to read catalog info for"},
                    "expected_result_type": "Dataset",
                    "comparison_type": "EQUALS",
                    "tolerance": 0.0,
                    "description": "Queries column definition data types from information catalog."
                }
            },
            {
                "code": "R010",
                "name": "Business Rule Validation",
                "category": "Business Rule",
                "description": "Evaluates custom SQL logical expressions against records.",
                "detail": {
                    "sql_template": "SELECT COUNT(*) AS violation_count FROM {table} WHERE NOT ({condition})",
                    "parameters": {
                        "table": "Table to run business rule validation on",
                        "condition": "Logical condition that must hold true (e.g. status = 'ACTIVE' AND price > 0)"
                    },
                    "expected_result_type": "Numeric",
                    "comparison_type": "EQUALS",
                    "tolerance": 0.0,
                    "description": "Counts records violating a custom SQL logical expression."
                }
            }
        ]

        seeded_categories = 0
        seeded_rules = 0

        for r_data in rules_data:
            existing_rule = await RuleRepository.get_rule_by_code(db, r_data["code"])
            if not existing_rule:
                cat = categories_map[r_data["category"]]
                rule = RuleMaster(
                    id=uuid4(),
                    rule_code=r_data["code"],
                    name=r_data["name"],
                    category_id=cat.id,
                    description=r_data["description"]
                )
                await RuleRepository.create_rule(db, rule)

                # Create Detail
                det_data = r_data["detail"]
                detail = RuleDetail(
                    id=uuid4(),
                    rule_id=rule.id,
                    sql_template=det_data["sql_template"],
                    parameters=det_data["parameters"],
                    expected_result_type=det_data["expected_result_type"],
                    comparison_type=det_data["comparison_type"],
                    tolerance=det_data["tolerance"],
                    description=det_data["description"]
                )
                await RuleRepository.create_detail(db, detail)
                seeded_rules += 1
            else:
                # Ensure details exist even if rule existed
                existing_detail = await RuleRepository.get_detail_by_rule_id(db, existing_rule.id)
                if not existing_detail:
                    det_data = r_data["detail"]
                    detail = RuleDetail(
                        id=uuid4(),
                        rule_id=existing_rule.id,
                        sql_template=det_data["sql_template"],
                        parameters=det_data["parameters"],
                        expected_result_type=det_data["expected_result_type"],
                        comparison_type=det_data["comparison_type"],
                        tolerance=det_data["tolerance"],
                        description=det_data["description"]
                    )
                    await RuleRepository.create_detail(db, detail)

        return {
            "seeded_categories": len(categories_data),
            "seeded_rules": seeded_rules
        }
