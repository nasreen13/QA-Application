import React, {
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  Alert,
  Box,
  CircularProgress,
  Grid,
  Paper,
  Typography,
} from "@mui/material";

import MetadataToolbar from "../components/MetadataToolbar";
import TableList from "../components/TableList";
import ColumnGrid from "../components/ColumnGrid";
import TableSummaryCard from "../components/TableSummaryCard";
import SqlQueryPanel from "../components/SqlQueryPanel";
import QueryResultGrid from "../components/QueryResultGrid";

import {
  useSchemas,
  useTables,
  useColumns,
  useExecuteQuery,
} from "../hooks/useMetadata";

import type {
  QueryResponse,
} from "../types/metadata";

import { useConnections } from "../../connections/hooks/useConnections";

const MetadataExplorerPage: React.FC = () => {
  //--------------------------------------------------
  // Connections
  //--------------------------------------------------

  const {
    data: connections = [],
    isLoading: loadingConnections,
    isError: connectionError,
  } = useConnections();

//--------------------------------------------------
// Selected Values
//--------------------------------------------------

const [selectedConnection, setSelectedConnection] =
  useState("");

const [selectedSchema, setSelectedSchema] =
  useState("");

const [selectedTable, setSelectedTable] =
  useState("");

const [search, setSearch] =
  useState("");

const [viewMode, setViewMode] =
  useState<"TABLE" | "QUERY">("TABLE");

const [sqlQuery, setSqlQuery] =
  useState("");

const [queryResult, setQueryResult] =
  useState<QueryResponse | null>(null);

const executeQueryMutation =
  useExecuteQuery();


const selectedConnectionObject = useMemo(() => {
return connections.find(
  (c) => c.id === selectedConnection
);
}, [connections, selectedConnection]);

  //--------------------------------------------------
  // Metadata Queries
  //--------------------------------------------------

  const {
    data: schemas = [],
    isLoading: loadingSchemas,
  } = useSchemas(selectedConnection);

  const {
    data: tables = [],
    isLoading: loadingTables,
  } = useTables(
    selectedConnection,
    selectedSchema
  );

  const {
    data: columns = [],
    isLoading: loadingColumns,
  } = useColumns(
    selectedConnection,
    selectedSchema,
    selectedTable
  );


  //--------------------------------------------------
// Execute SQL
//--------------------------------------------------

  const handleExecuteQuery = async () => {
    if (
      !selectedConnection ||
      !sqlQuery.trim()
    ) {
      return;
    }

    try {
      const result =
        await executeQueryMutation.mutateAsync({
          connectionId: selectedConnection,
          request: {
            query: sqlQuery,
          },
        });

      setQueryResult(result);
    } catch (error) {
      console.error(error);
    }
  };
  //--------------------------------------------------
  // Auto Select Connection
  //--------------------------------------------------

  useEffect(() => {
    if (
      connections.length > 0 &&
      !selectedConnection
    ) {
      setSelectedConnection(
        connections[0].id
      );
    }
  }, [connections]);

  //--------------------------------------------------
  // Auto Select Schema
  //--------------------------------------------------

  useEffect(() => {
    if (schemas.length > 0) {
      setSelectedSchema(
        schemas[0].name
      );
    } else {
      setSelectedSchema("");
    }

    setSelectedTable("");
  }, [schemas]);

  //--------------------------------------------------
  // Auto Select Table
  //--------------------------------------------------

  useEffect(() => {
    if (tables.length > 0) {
      setSelectedTable(
        tables[0].name
      );
    } else {
      setSelectedTable("");
    }
  }, [tables]);

  //--------------------------------------------------
  // Filter Tables
  //--------------------------------------------------

  const filteredTables = useMemo(() => {
    if (!search.trim()) {
      return tables;
    }

    return tables.filter((table) =>
      table.name
        .toLowerCase()
        .includes(search.toLowerCase())
    );
  }, [tables, search]);
  //--------------------------------------------------
  // Loading
  //--------------------------------------------------

  if (loadingConnections) {
    return (
      <Box
        display="flex"
        justifyContent="center"
        mt={10}
      >
        <CircularProgress />
      </Box>
    );
  }

  //--------------------------------------------------
  // Error
  //--------------------------------------------------

  if (connectionError) {
    return (
      <Alert severity="error">
        Unable to load connections.
      </Alert>
    );
  }

  //--------------------------------------------------
  // UI
  //--------------------------------------------------

  return (
    <Box>
      <Typography
        variant="h4"
        fontWeight={700}
        mb={3}
      >
        Metadata Explorer
      </Typography>

      <MetadataToolbar
  connections={connections}
  schemas={schemas}
  selectedConnection={selectedConnection}
  selectedSchema={selectedSchema}
  search={search}
  viewMode={viewMode}
  onViewModeChange={setViewMode}
  onExecuteQuery={handleExecuteQuery}
  onConnectionChange={(value) => {
    setSelectedConnection(value);
    setSelectedSchema("");
    setSelectedTable("");
  }}
  onSchemaChange={(value) => {
    setSelectedSchema(value);
    setSelectedTable("");
  }}
  onSearchChange={setSearch}
/>

    <Grid container spacing={3}>

  {viewMode === "TABLE" && (
    <>
      <Grid
        item
        xs={12}
        md={4}
      >
        <Paper sx={{ p: 2, height: "100%" }}>
          {loadingSchemas || loadingTables ? (
            <Box
              display="flex"
              justifyContent="center"
              py={5}
            >
              <CircularProgress />
            </Box>
          ) : (
            <TableList
              tables={filteredTables}
              selectedTable={selectedTable}
              onSelectTable={setSelectedTable}
            />
          )}
        </Paper>
      </Grid>

      <Grid
        item
        xs={12}
        md={8}
      >
        <Box
          display="flex"
          flexDirection="column"
          gap={2}
        >
          <Paper sx={{ p: 2 }}>
            {loadingColumns ? (
              <Box
                display="flex"
                justifyContent="center"
                py={5}
              >
                <CircularProgress />
              </Box>
            ) : (
              <ColumnGrid
                columns={columns}
              />
            )}
          </Paper>

          <TableSummaryCard
  databaseName={
    selectedConnectionObject?.database_name ??
    "-"
  }
  schemaName={selectedSchema}
  tableName={selectedTable}
  columnCount={columns.length}
  connectionName={
    selectedConnectionObject?.name ??
    "-"
  }
  connectionRole={
    selectedConnectionObject?.connection_role ??
    "-"
  }
  onUseAsSource={() => {
    console.log("Use as Source");
  }}
  onUseAsTarget={() => {
    console.log("Use as Target");
  }}
/>
        </Box>
      </Grid>
    </>
  )}

  {viewMode === "QUERY" && (
    <Grid item xs={12}>
      <Box
        display="flex"
        flexDirection="column"
        gap={2}
      >
        <SqlQueryPanel
          sqlQuery={sqlQuery}
          onQueryChange={setSqlQuery}
          onExecute={handleExecuteQuery}
        />

        {queryResult && (
          <QueryResultGrid
            columns={queryResult.columns}
            rows={queryResult.rows}
          />
        )}
      </Box>
    </Grid>
  )}

</Grid>
    </Box>
  );
};

export default MetadataExplorerPage;