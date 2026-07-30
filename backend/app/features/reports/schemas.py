from pydantic import BaseModel


class StatusChartItem(BaseModel):
    name: str
    value: int


class RecentExecution(BaseModel):
    run_id: str
    source_table: str
    target_table: str
    status: str
    executed_at: str


class TrendChartItem(BaseModel):
    date: str
    runs: int

class ValidationSummaryItem(BaseModel):
    test_name: str
    passed: int
    failed: int


class DashboardReport(BaseModel):
    total_runs: int
    passed_runs: int
    failed_runs: int
    success_rate: float
    today_runs: int
    total_tables: int

    status_chart: list[StatusChartItem]
    recent_executions: list[RecentExecution]
    trend_chart: list[TrendChartItem]
    validation_summary: list[ValidationSummaryItem]