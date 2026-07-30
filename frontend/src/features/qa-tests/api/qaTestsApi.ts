import axios from "axios";

const API = axios.create({
  baseURL: "http://localhost:8000/api/v1",
});

export interface RunQATestsRequest {
  source_connection_id: string;
  target_connection_id: string;

  source_schema: string;
  target_schema: string;

  source_table: string;
  target_table: string;

  tests: {
    rowCount: boolean;
    duplicateCheck: boolean;
    nullCheck: boolean;
    schemaValidation: boolean;
    columnCount: boolean;

    dataTypeValidation: boolean;
    primaryKeyValidation: boolean;

    aggregateValidation: {
      enabled: boolean;
      function?: string;
      column?: string;
    };

    referentialIntegrityValidation: {
      enabled: boolean;
      parent_table?: string;
      parent_column?: string;
      child_column?: string;
    };

    randomRecordValidation: {
      enabled: boolean;
      key_column?: string;
      sample_size: number;
    };
  };
}

export const runQATests = async (
  request: RunQATestsRequest
) => {
  const response = await API.post(
    "/qa-tests/run",
    request
  );

  return response.data;
};