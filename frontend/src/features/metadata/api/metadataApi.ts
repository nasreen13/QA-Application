import api from "../../../services/api";

import type {
  SchemaInfo,
  TableInfo,
  ColumnInfo,
  QueryRequest,
  QueryResponse,
} from "../types/metadata";

// ==========================================================
// Get Schemas
// ==========================================================

export const getSchemas = async (
  connectionId: string
): Promise<SchemaInfo[]> => {
  const response = await api.get(
    `/api/v1/metadata/${connectionId}/schemas`
  );

  return response.data;
};

// ==========================================================
// Get Tables
// ==========================================================

export const getTables = async (
  connectionId: string,
  schema: string
): Promise<TableInfo[]> => {
  const response = await api.get(
    `/api/v1/metadata/${connectionId}/tables`,
    {
      params: {
        schema,
      },
    }
  );

  return response.data;
};

// ==========================================================
// Get Columns
// ==========================================================

export const getColumns = async (
  connectionId: string,
  schema: string,
  table: string
): Promise<ColumnInfo[]> => {
  const response = await api.get(
    `/api/v1/metadata/${connectionId}/columns`,
    {
      params: {
        schema,
        table,
      },
    }
  );

  return response.data;
};

// ==========================================================
// Execute SQL Query
// ==========================================================

export const executeQuery = async (
  connectionId: string,
  request: QueryRequest
): Promise<QueryResponse> => {
  const response = await api.post(
    `/api/v1/metadata/${connectionId}/query`,
    request
  );

  return response.data;
};