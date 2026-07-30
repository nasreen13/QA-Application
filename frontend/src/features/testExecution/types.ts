export interface ExecutionSummary {
  id: string;
  executed_at: string;

  source_schema: string;
  target_schema: string;

  source_table: string;
  target_table: string;

  overall_status: string;
}

export interface ExecutionResult {
  id: string;

  test_name: string;
  status: string;

  source_value?: string;
  target_value?: string;

  message: string;
}

export interface ExecutionDetails {
  run: ExecutionSummary;
  results: ExecutionResult[];
}