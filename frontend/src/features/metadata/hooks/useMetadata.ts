import {
  useMutation,
  useQuery,
} from "@tanstack/react-query";

import {
  executeQuery,
  getColumns,
  getSchemas,
  getTables,
} from "../api/metadataApi";

import type {
  QueryRequest,
} from "../types/metadata";

// ==========================================================
// Get Schemas
// ==========================================================

export const useSchemas = (
  connectionId: string
) => {
  return useQuery({
    queryKey: [
      "metadata",
      "schemas",
      connectionId,
    ],

    queryFn: () =>
      getSchemas(connectionId),

    enabled: !!connectionId,
  });
};

// ==========================================================
// Get Tables
// ==========================================================

export const useTables = (
  connectionId: string,
  schema: string
) => {
  return useQuery({
    queryKey: [
      "metadata",
      "tables",
      connectionId,
      schema,
    ],

    queryFn: () =>
      getTables(
        connectionId,
        schema
      ),

    enabled:
      !!connectionId &&
      !!schema,
  });
};

// ==========================================================
// Get Columns
// ==========================================================

export const useColumns = (
  connectionId: string,
  schema: string,
  table: string
) => {
  return useQuery({
    queryKey: [
      "metadata",
      "columns",
      connectionId,
      schema,
      table,
    ],

    queryFn: () =>
      getColumns(
        connectionId,
        schema,
        table
      ),

    enabled:
      !!connectionId &&
      !!schema &&
      !!table,
  });
};

// ==========================================================
// Execute SQL Query
// ==========================================================

export const useExecuteQuery = () => {
  return useMutation({
    mutationFn: ({
      connectionId,
      request,
    }: {
      connectionId: string;
      request: QueryRequest;
    }) =>
      executeQuery(
        connectionId,
        request
      ),
  });
};