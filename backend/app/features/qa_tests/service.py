"""
==========================================================
QA Tests Service
==========================================================

Business logic for executing QA Tests.
"""
import random
import traceback

from sqlalchemy.ext.asyncio import AsyncSession
from app.features.execution_history.repository import ExecutionHistoryRepository
from app.features.metadata.repository import MetadataRepository
from app.features.qa_tests.schemas import (
    RunQATestsRequest,
    RunQATestsResponse,
    TestResult,
)


class QATestsService:

    @staticmethod
    def compare_rows(source_row, target_row):
        return source_row == target_row
    # ======================================================
    # Execute QA Tests
    # ======================================================

    @staticmethod
    async def run_tests(
        db: AsyncSession,
        request: RunQATestsRequest,
    ) -> RunQATestsResponse:

        results = []
        overall_status = "PASS"
        source_pk = []

        # ==================================================
        # Row Count Validation
        # ==================================================

        if request.tests.rowCount:

            try:

                source_query = f"""
                SELECT COUNT(*)
                FROM {request.source_schema}.{request.source_table}
                """

                target_query = f"""
                SELECT COUNT(*)
                FROM {request.target_schema}.{request.target_table}
                """

                source_result = await MetadataRepository.execute_query(
                    db,
                    request.source_connection_id,
                    source_query,
                )

                target_result = await MetadataRepository.execute_query(
                    db,
                    request.target_connection_id,
                    target_query,
                )

                source_count = source_result["rows"][0][0]
                target_count = target_result["rows"][0][0]

                if source_count == target_count:

                    results.append(
                        TestResult(
                            test_name="Row Count",
                            status="PASS",
                            source_value=str(source_count),
                            target_value=str(target_count),
                            message="Row counts match.",
                        )
                    )

                else:

                    overall_status = "FAIL"

                    results.append(
                        TestResult(
                            test_name="Row Count",
                            status="FAIL",
                            source_value=str(source_count),
                            target_value=str(target_count),
                            message="Row counts do not match.",
                        )
                    )

            except Exception as ex:

                overall_status = "FAIL"

                results.append(
                    TestResult(
                        test_name="Row Count",
                        status="ERROR",
                        message=str(ex),
                    )
                )

        # ==================================================
        # Duplicate Check
        # ==================================================

        if request.tests.duplicateCheck:

            try:

                columns_query = f"""
                SELECT column_name
                FROM information_schema.columns
                WHERE table_schema = '{request.source_schema}'
                AND table_name = '{request.source_table}'
                ORDER BY ordinal_position
                """

                columns_result = await MetadataRepository.execute_query(
                    db,
                    request.source_connection_id,
                    columns_query,
                )

                columns = [
                    row[0]
                    for row in columns_result["rows"]
                ]

                group_by_columns = ", ".join(columns)

                duplicate_query = f"""
                SELECT COUNT(*)
                FROM (
                    SELECT
                        {group_by_columns},
                        COUNT(*) AS duplicate_count
                    FROM {request.source_schema}.{request.source_table}
                    GROUP BY {group_by_columns}
                    HAVING COUNT(*) > 1
                ) duplicates
                """

                duplicate_result = await MetadataRepository.execute_query(
                    db,
                    request.source_connection_id,
                    duplicate_query,
                )

                duplicate_count = duplicate_result["rows"][0][0]

                if duplicate_count == 0:

                    results.append(
                        TestResult(
                            test_name="Duplicate Check",
                            status="PASS",
                            source_value="0",
                            target_value="0",
                            message="No duplicate records found.",
                        )
                    )

                else:

                    overall_status = "FAIL"

                    results.append(
                        TestResult(
                            test_name="Duplicate Check",
                            status="FAIL",
                            source_value=str(duplicate_count),
                            target_value="0",
                            message=f"{duplicate_count} duplicate records found.",
                        )
                    )

            except Exception as ex:

                overall_status = "FAIL"

                results.append(
                    TestResult(
                        test_name="Duplicate Check",
                        status="ERROR",
                        message=str(ex),
                    )
                )

        # ==================================================
        # Null Check
        # ==================================================

        if request.tests.nullCheck:

            try:

                columns_query = f"""
                SELECT column_name
                FROM information_schema.columns
                WHERE table_schema = '{request.source_schema}'
                AND table_name = '{request.source_table}'
                ORDER BY ordinal_position
                """

                columns_result = await MetadataRepository.execute_query(
                    db,
                    request.source_connection_id,
                    columns_query,
                )

                columns = [row[0] for row in columns_result["rows"]]

                mismatched_columns = []

                source_total_nulls = 0
                target_total_nulls = 0

                for column in columns:

                    source_query = f"""
                    SELECT COUNT(*)
                    FROM {request.source_schema}.{request.source_table}
                    WHERE "{column}" IS NULL
                    """

                    target_query = f"""
                    SELECT COUNT(*)
                    FROM {request.target_schema}.{request.target_table}
                    WHERE "{column}" IS NULL
                    """

                    source_result = await MetadataRepository.execute_query(
                        db,
                        request.source_connection_id,
                        source_query,
                    )

                    target_result = await MetadataRepository.execute_query(
                        db,
                        request.target_connection_id,
                        target_query,
                    )

                    source_nulls = source_result["rows"][0][0]
                    target_nulls = target_result["rows"][0][0]

                    source_total_nulls += source_nulls
                    target_total_nulls += target_nulls

                    if source_nulls != target_nulls:
                        mismatched_columns.append(
                            f"{column} ({source_nulls} != {target_nulls})"
                        )

                if len(mismatched_columns) == 0:

                    results.append(
                        TestResult(
                            test_name="Null Check",
                            status="PASS",
                            source_value=str(source_total_nulls),
                            target_value=str(target_total_nulls),
                            message="NULL counts match across all columns.",
                        )
                    )

                else:

                    overall_status = "FAIL"

                    results.append(
                        TestResult(
                            test_name="Null Check",
                            status="FAIL",
                            source_value=str(source_total_nulls),
                            target_value=str(target_total_nulls),
                            message="NULL count mismatch: "
                            + ", ".join(mismatched_columns),
                        )
                    )

            except Exception as ex:

                overall_status = "FAIL"

                results.append(
                    TestResult(
                        test_name="Null Check",
                        status="ERROR",
                        message=str(ex),
                    )
                )
        # ==================================================
        # Schema Validation
        # ==================================================

        if request.tests.schemaValidation:

            try:

                source_query = f"""
                SELECT
                    column_name
                FROM information_schema.columns
                WHERE table_schema = '{request.source_schema}'
                AND table_name = '{request.source_table}'
                ORDER BY ordinal_position
                """

                target_query = f"""
                SELECT
                    column_name
                FROM information_schema.columns
                WHERE table_schema = '{request.target_schema}'
                AND table_name = '{request.target_table}'
                ORDER BY ordinal_position
                """

                source_result = await MetadataRepository.execute_query(
                    db,
                    request.source_connection_id,
                    source_query,
                )

                target_result = await MetadataRepository.execute_query(
                    db,
                    request.target_connection_id,
                    target_query,
                )

                source_columns = [
                    row[0]
                    for row in source_result["rows"]
                ]

                target_columns = [
                    row[0]
                    for row in target_result["rows"]
                ]

                if source_columns == target_columns:

                    results.append(
                        TestResult(
                            test_name="Schema Validation",
                            status="PASS",
                            source_value=str(len(source_columns)),
                            target_value=str(len(target_columns)),
                            message="Source and Target schemas match.",
                        )
                    )

                else:

                    overall_status = "FAIL"

                    results.append(
                        TestResult(
                            test_name="Schema Validation",
                            status="FAIL",
                            source_value=", ".join(source_columns),
                            target_value=", ".join(target_columns),
                            message="Schema mismatch detected.",
                        )
                    )

            except Exception as ex:

                overall_status = "FAIL"

                results.append(
                    TestResult(
                        test_name="Schema Validation",
                        status="ERROR",
                        message=str(ex),
                    )
                )

                # ==================================================
        # Column Count
        # ==================================================

        if request.tests.columnCount:

            try:

                source_query = f"""
                SELECT COUNT(*)
                FROM information_schema.columns
                WHERE table_schema = '{request.source_schema}'
                AND table_name = '{request.source_table}'
                """

                target_query = f"""
                SELECT COUNT(*)
                FROM information_schema.columns
                WHERE table_schema = '{request.target_schema}'
                AND table_name = '{request.target_table}'
                """

                source_result = await MetadataRepository.execute_query(
                    db,
                    request.source_connection_id,
                    source_query,
                )

                target_result = await MetadataRepository.execute_query(
                    db,
                    request.target_connection_id,
                    target_query,
                )

                source_count = source_result["rows"][0][0]
                target_count = target_result["rows"][0][0]

                if source_count == target_count:

                    results.append(
                        TestResult(
                            test_name="Column Count",
                            status="PASS",
                            source_value=str(source_count),
                            target_value=str(target_count),
                            message="Column counts match.",
                        )
                    )

                else:

                    overall_status = "FAIL"

                    results.append(
                        TestResult(
                            test_name="Column Count",
                            status="FAIL",
                            source_value=str(source_count),
                            target_value=str(target_count),
                            message="Column counts do not match.",
                        )
                    )

            except Exception as ex:

                overall_status = "FAIL"

                results.append(
                    TestResult(
                        test_name="Column Count",
                        status="ERROR",
                        message=str(ex),
                    )
                )


# ==================================================
# Aggregate Validation
# ==================================================

        if (
            request.tests.aggregateValidation.enabled
            and request.tests.aggregateValidation.column
        ):

            try:

                column = request.tests.aggregateValidation.column

                aggregate_functions = [
                    "SUM",
                    "AVG",
                    "MIN",
                    "MAX",
                ]

                mismatches = []

                for func in aggregate_functions:

                    source_query = f"""
                    SELECT {func}("{column}")
                    FROM {request.source_schema}.{request.source_table}
                    """

                    target_query = f"""
                    SELECT {func}("{column}")
                    FROM {request.target_schema}.{request.target_table}
                    """

                    source_result = await MetadataRepository.execute_query(
                        db,
                        request.source_connection_id,
                        source_query,
                    )

                    target_result = await MetadataRepository.execute_query(
                        db,
                        request.target_connection_id,
                        target_query,
                    )

                    source_value = source_result["rows"][0][0]
                    target_value = target_result["rows"][0][0]

                    if source_value != target_value:

                        mismatches.append(
                            f"{func}: {source_value} != {target_value}"
                        )

                if len(mismatches) == 0:

                    results.append(
                        TestResult(
                            test_name="Aggregate Validation",
                            status="PASS",
                            message=f"SUM, AVG, MIN and MAX match for '{column}'.",
                        )
                    )

                else:

                    overall_status = "FAIL"

                    results.append(
                        TestResult(
                            test_name="Aggregate Validation",
                            status="FAIL",
                            message=", ".join(mismatches),
                        )
                    )

            except Exception as ex:

                overall_status = "FAIL"

                results.append(
                    TestResult(
                        test_name="Aggregate Validation",
                        status="ERROR",
                        message=str(ex),
                    )
                )
        # ==================================================
        # Data Type Validation
        # ==================================================

        if request.tests.dataTypeValidation:

            try:

                source_query = f"""
                SELECT
                    column_name,
                    data_type
                FROM information_schema.columns
                WHERE table_schema = '{request.source_schema}'
                AND table_name = '{request.source_table}'
                ORDER BY ordinal_position
                """

                target_query = f"""
                SELECT
                    column_name,
                    data_type
                FROM information_schema.columns
                WHERE table_schema = '{request.target_schema}'
                AND table_name = '{request.target_table}'
                ORDER BY ordinal_position
                """

                source_result = await MetadataRepository.execute_query(
                    db,
                    request.source_connection_id,
                    source_query,
                )

                target_result = await MetadataRepository.execute_query(
                    db,
                    request.target_connection_id,
                    target_query,
                )

                if source_result["rows"] == target_result["rows"]:

                    results.append(
                        TestResult(
                            test_name="Data Type Validation",
                            status="PASS",
                            message="Data types match.",
                        )
                    )

                else:

                    overall_status = "FAIL"

                    results.append(
                        TestResult(
                            test_name="Data Type Validation",
                            status="FAIL",
                            message="Data type mismatch detected.",
                        )
                    )

            except Exception as ex:

                overall_status = "FAIL"

                results.append(
                    TestResult(
                        test_name="Data Type Validation",
                        status="ERROR",
                        message=str(ex),
                    )
                )

        # ==================================================
        # Primary Key Validation
        # ==================================================

        if request.tests.primaryKeyValidation:

            try:

                source_query = f"""
                SELECT
                    kcu.column_name
                FROM information_schema.table_constraints tc
                JOIN information_schema.key_column_usage kcu
                  ON tc.constraint_name = kcu.constraint_name
                 AND tc.table_schema = kcu.table_schema
                WHERE tc.constraint_type = 'PRIMARY KEY'
                  AND tc.table_schema = '{request.source_schema}'
                  AND tc.table_name = '{request.source_table}'
                ORDER BY kcu.ordinal_position
                """

                target_query = f"""
                SELECT
                    kcu.column_name
                FROM information_schema.table_constraints tc
                JOIN information_schema.key_column_usage kcu
                  ON tc.constraint_name = kcu.constraint_name
                 AND tc.table_schema = kcu.table_schema
                WHERE tc.constraint_type = 'PRIMARY KEY'
                  AND tc.table_schema = '{request.target_schema}'
                  AND tc.table_name = '{request.target_table}'
                ORDER BY kcu.ordinal_position
                """

                source_result = await MetadataRepository.execute_query(
                    db,
                    request.source_connection_id,
                    source_query,
                )

                target_result = await MetadataRepository.execute_query(
                    db,
                    request.target_connection_id,
                    target_query,
                )

                source_pk = [row[0] for row in source_result["rows"]]
                print("SOURCE PK:", source_pk)
                target_pk = [row[0] for row in target_result["rows"]]

                if not source_pk or not target_pk:

                    overall_status = "FAIL"

                    results.append(
                        TestResult(
                            test_name="Primary Key Validation",
                            status="FAIL",
                            message="Primary key constraint not found on one or both tables.",
                        )
                    )

                elif source_pk == target_pk:

                    results.append(
                        TestResult(
                            test_name="Primary Key Validation",
                            status="PASS",
                            source_value=", ".join(source_pk),
                            target_value=", ".join(target_pk),
                            message="Primary keys match.",
                        )
                    )

                else:

                    overall_status = "FAIL"

                    results.append(
                        TestResult(
                            test_name="Primary Key Validation",
                            status="FAIL",
                            source_value=", ".join(source_pk),
                            target_value=", ".join(target_pk),
                            message="Primary key mismatch.",
                        )
                    )

            except Exception as ex:

                overall_status = "FAIL"

                results.append(
                    TestResult(
                        test_name="Primary Key Validation",
                        status="ERROR",
                        message=str(ex),
                    )
                )

# ==================================================
# Random Record Comparison
# ==================================================
        print("RRC SOURCE PK:", source_pk)

        if request.tests.randomRecordValidation.enabled:

            try:

                sample_size = request.tests.randomRecordValidation.sample_size

                # Reuse the primary key found in Primary Key Validation
                if not source_pk:

                    overall_status = "FAIL"

                    results.append(
                        TestResult(
                            test_name="Random Record Comparison",
                            status="FAIL",
                            message="Primary key not found.",
                        )
                    )

                else:

                    print("====================================")
                    print("Frontend Selected Key Column:")
                    print(request.tests.randomRecordValidation.key_column)
                    print("====================================")

                    pk_column = request.tests.randomRecordValidation.key_column

                    print("RRC KEY COLUMN:", pk_column)

                    pk_values_query = f"""
                    SELECT `{pk_column}`
                    FROM {request.source_schema}.{request.source_table}
                    """

                    pk_values_result = await MetadataRepository.execute_query(
                        db,
                        request.source_connection_id,
                        pk_values_query,
                    )

                    pk_values = [row[0] for row in pk_values_result["rows"]]

                    sample_size = min(sample_size, len(pk_values))

                    selected_keys = random.sample(pk_values, sample_size)

                    mismatch_count = 0

                    for key in selected_keys:

                        source_query = f"""
                        SELECT *
                        FROM {request.source_schema}.{request.source_table}
                        WHERE `{pk_column}` = {repr(key)}
                        """

                        target_query = f"""
                        SELECT *
                        FROM {request.target_schema}.{request.target_table}
                        WHERE `{pk_column}` = {repr(key)}
                        """

                        source_result = await MetadataRepository.execute_query(
                            db,
                            request.source_connection_id,
                            source_query,
                        )

                        print("========== SOURCE RESULT ==========")
                        print(source_result)
                        print("==============================")

                        target_result = await MetadataRepository.execute_query(
                            db,
                            request.target_connection_id,
                            target_query,
                        )

                        print("========== TARGET RESULT ==========")
                        print(target_result)
                        print("==============================")

                        target_result = await MetadataRepository.execute_query(
                            db,
                            request.target_connection_id,
                            target_query,
                        )

                        if (
                            len(source_result["rows"]) == 0
                            or len(target_result["rows"]) == 0
                        ):
                            mismatch_count += 1
                            continue

                        if not QATestsService.compare_rows(
                            source_result["rows"][0],
                            target_result["rows"][0],
                        ):
                            mismatch_count += 1

                    if mismatch_count == 0:

                        results.append(
                            TestResult(
                                test_name="Random Record Comparison",
                                status="PASS",
                                message=f"All {sample_size} sampled records matched.",
                            )
                        )

                    else:

                        overall_status = "FAIL"

                        results.append(
                            TestResult(
                                test_name="Random Record Comparison",
                                status="FAIL",
                                message=f"{mismatch_count} sampled records did not match.",
                            )
                        )


            except Exception as ex:

                traceback.print_exc()

                overall_status = "FAIL"

                results.append(
                    TestResult(
                        test_name="Random Record Comparison",
                        status="ERROR",
                        message=str(ex),
                    )
                )


        history_repo = ExecutionHistoryRepository(db)

        run_id = await history_repo.create_run(
            source_connection_id=request.source_connection_id,
            target_connection_id=request.target_connection_id,
            source_schema=request.source_schema,
            target_schema=request.target_schema,
            source_table=request.source_table,
            target_table=request.target_table,
            overall_status=overall_status,
        )

        for result in results:
            await history_repo.create_result(
                run_id=run_id,
                test_name=result.test_name,
                status=result.status,
                source_value=getattr(result, "source_value", None),
                target_value=getattr(result, "target_value", None),
                message=result.message,
            )

        await db.commit()

        return RunQATestsResponse(
            overall_status=overall_status,
            results=results,
        )

