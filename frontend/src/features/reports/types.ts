export interface StatusChartItem {
  name: string;
  value: number;
}

export interface TrendChartItem {
  date: string;
  runs: number;
}

export interface RecentExecution {
  run_id: string;
  source_table: string;
  target_table: string;
  status: string;
  executed_at: string;
}

export interface ValidationSummaryItem {
  test_name: string;
  passed: number;
  failed: number;
}



export interface DashboardFilter {
  status: string; // 'ALL' | 'PASS' | 'FAIL'
  search: string;
  date: string;
}

export interface DashboardReport {
  total_runs: number;
  passed_runs: number;
  failed_runs: number;
  success_rate: number;
  today_runs: number;
  total_tables: number;

  status_chart: StatusChartItem[];

  recent_executions: RecentExecution[];

  trend_chart: TrendChartItem[];

  validation_summary: ValidationSummaryItem[];
}