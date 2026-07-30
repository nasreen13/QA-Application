import re

from sqlalchemy.ext.asyncio import AsyncSession

from app.models.execution import Execution
from app.schemas.execution import ExecutionCreate

from app.features.execution.repository import ExecutionRepository
from app.features.rules.repository import RuleRepository
from app.features.connections.repository import ConnectionRepository

from app.core.database_connectors.factory import DatabaseFactory


class ExecutionService:

    @staticmethod
    async def create_execution(
        db: AsyncSession,
        request: ExecutionCreate,
    ) -> Execution:

        execution = Execution(
            project_id=request.project_id,
            rule_id=request.rule_id,
            source_connection_id=request.source_connection_id,
            target_connection_id=request.target_connection_id,
            source_table=request.source_table,
            target_table=request.target_table,
            parameters=request.parameters,
            status="PENDING",
        )

        return await ExecutionRepository.create(
            db=db,
            execution=execution,
        )

    @staticmethod
    async def run_execution(
        db: AsyncSession,
        request: ExecutionCreate,
    ) -> Execution:

        # --------------------------------------------------
        # Step 1 - Create Execution Record
        # --------------------------------------------------

        execution = await ExecutionService.create_execution(
            db=db,
            request=request,
        )

        source_connector = None
        target_connector = None

        try:

            # --------------------------------------------------
            # Step 2 - Load Rule
            # --------------------------------------------------

            rule = await RuleRepository.get_rule_by_id(
                db=db,
                rule_id=request.rule_id,
            )

            if rule is None:
                raise Exception("Rule not found.")

            detail = await RuleRepository.get_detail_by_rule_id(
                db=db,
                rule_id=rule.id,
            )

            if detail is None:
                raise Exception("Rule detail not found.")

            # --------------------------------------------------
            # Step 3 - Load Connections
            # --------------------------------------------------

            source_connection = await ConnectionRepository.get_by_id(
                db=db,
                connection_id=request.source_connection_id,
            )

            if source_connection is None:
                raise Exception("Source connection not found.")

            target_connection = await ConnectionRepository.get_by_id(
                db=db,
                connection_id=request.target_connection_id,
            )

            if target_connection is None:
                raise Exception("Target connection not found.")

            # --------------------------------------------------
            # Step 4 - Validate Table Names
            # --------------------------------------------------

            table_pattern = r"^[A-Za-z0-9_.]+$"

            if not re.match(table_pattern, request.source_table):
                raise Exception("Invalid source table name.")

            if not re.match(table_pattern, request.target_table):
                raise Exception("Invalid target table name.")

            # --------------------------------------------------
            # Step 5 - Create Database Connectors
            # --------------------------------------------------

            source_connector = DatabaseFactory.get_connector(
                source_connection
            )

            target_connector = DatabaseFactory.get_connector(
                target_connection
            )

            source_connector.connect()
            target_connector.connect()

            # --------------------------------------------------
            # Step 6 - Build SQL
            # --------------------------------------------------

            source_sql = detail.sql_template.replace(
                "{table}",
                request.source_table,
            )

            target_sql = detail.sql_template.replace(
                "{table}",
                request.target_table,
            )

            # --------------------------------------------------
            # Step 7 - Execute Queries
            # --------------------------------------------------

            source_result = source_connector.execute_scalar(
                source_sql
            )

            target_result = target_connector.execute_scalar(
                target_sql
            )

            # --------------------------------------------------
            # Step 8 - Compare Results
            # --------------------------------------------------

            if source_result == target_result:

                status = "PASS"

                comparison_result = (
                    f"Row Count Matched ({source_result})"
                )

            else:

                status = "FAIL"

                comparison_result = (
                    f"Row Count Mismatch | "
                    f"Source={source_result}, "
                    f"Target={target_result}"
                )

            # --------------------------------------------------
            # Step 9 - Update Execution
            # --------------------------------------------------

            execution = await ExecutionRepository.update_status(
                db=db,
                execution=execution,
                status=status,
                source_result=str(source_result),
                target_result=str(target_result),
                comparison_result=comparison_result,
            )

            return execution

        except Exception as ex:

            execution = await ExecutionRepository.update_status(
                db=db,
                execution=execution,
                status="ERROR",
                source_result=None,
                target_result=None,
                comparison_result=str(ex),
            )

            return execution

        finally:

            if source_connector:
                source_connector.close()

            if target_connector:
                target_connector.close()