import React, {
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  Box,
  Typography,
  Grid,
  Paper,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Checkbox,
  FormControlLabel,
  Button,
  Divider,
  Alert,
  Chip,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  CircularProgress,
  TextField,
} from "@mui/material";

import { useConnections } from "../../connections/hooks/useConnections";
import {
  useSchemas,
  useTables,
  useColumns,
} from "../../metadata/hooks/useMetadata";

import { runQATests } from "../api/qaTestsApi";

const QATestsPage: React.FC = () => {
  //--------------------------------------------------
  // Connections
  //--------------------------------------------------

  const {
    data: connections = [],
  } = useConnections();

  //--------------------------------------------------
  // Selected Connections
  //--------------------------------------------------

  const [sourceConnection, setSourceConnection] =
    useState("");

  const [targetConnection, setTargetConnection] =
    useState("");

  //--------------------------------------------------
  // Schemas
  //--------------------------------------------------

  const [sourceSchema, setSourceSchema] =
    useState("");

  const [targetSchema, setTargetSchema] =
    useState("");

  //--------------------------------------------------
  // Tables
  //--------------------------------------------------

  const [sourceTable, setSourceTable] =
    useState("");

  const [targetTable, setTargetTable] =
    useState("");
 
  const [aggregateColumn, setAggregateColumn] = useState("");

  const [aggregateFunction, setAggregateFunction] =
    useState("SUM");

    //--------------------------------------------------
    // Search / Tests
    //--------------------------------------------------

    const [tests, setTests] = useState({

        rowCount: true,
        duplicateCheck: true,
        nullCheck: true,
        schemaValidation: true,
        columnCount: true,

        aggregateValidation: {
            enabled: false,
            function: "SUM",
            column: "",
        },

        referentialIntegrityValidation: {
            enabled: false,
            parent_table: "",
            parent_column: "",
            child_column: "",
        },       

        randomRecordValidation: {
            enabled: false,
            key_column: "",
            sample_size: 10,
        },

        dataTypeValidation: true,
        primaryKeyValidation: true,

    });

    const [loading, setLoading] = useState(false);

    interface TestResult {
        test_name: string;
        status: string;
        source_value: string | null;
        target_value: string | null;
        message: string;
    }

    const [results, setResults] =
        useState<TestResult[]>([]);

    const [overallStatus, setOverallStatus] =
    useState("");

  //--------------------------------------------------
  // Load Schemas
  //--------------------------------------------------

  const {
    data: sourceSchemas = [],
  } = useSchemas(sourceConnection);

  const {
    data: targetSchemas = [],
  } = useSchemas(targetConnection);

  //--------------------------------------------------
  // Load Tables
  //--------------------------------------------------

  const {
    data: sourceTables = [],
  } = useTables(
    sourceConnection,
    sourceSchema
  );

    const {
    data: sourceColumns = [],
    } = useColumns(
    sourceConnection,
    sourceSchema,
    sourceTable
    );

    const numericColumns = useMemo(() => {
    const numericTypes = [
        "int",
        "bigint",
        "smallint",
        "tinyint",
        "decimal",
        "numeric",
        "float",
        "real",
        "money",
        "smallmoney",
        "double",
        "double precision",
    ];

    return sourceColumns.filter((column: any) =>
        numericTypes.includes(
        column.data_type.toLowerCase()
        )
    );
    }, [sourceColumns]);


  const {
    data: targetTables = [],
  } = useTables(
    targetConnection,
    targetSchema
  );

  //--------------------------------------------------
  // Auto Select Source Connection
  //--------------------------------------------------

  useEffect(() => {
    const sourceConn = connections.find(
      (c) => c.id === sourceConnection
    );

    if (!sourceConn) {
      setSourceSchema("");
      return;
    }

    setSourceSchema(sourceConn.database_name);
    setSourceTable("");

  }, [sourceConnection, connections]);

  //--------------------------------------------------
  // Auto Select Target Connection
  //--------------------------------------------------

  useEffect(() => {
    const targetConn = connections.find(
      (c) => c.id === targetConnection
    );

    if (!targetConn) {
      setTargetSchema("");
      return;
    }

    setTargetSchema(targetConn.database_name);
    setTargetTable("");

  }, [targetConnection, connections]);

  //--------------------------------------------------
  // Auto Select Source Schema
  //--------------------------------------------------

  useEffect(() => {
    if (sourceSchemas.length > 0) {
      setSourceSchema(
        sourceSchemas[0].name
      );
    } else {
      setSourceSchema("");
    }

    setSourceTable("");
  }, [sourceSchemas]);

  //--------------------------------------------------
  // Auto Select Target Schema
  //--------------------------------------------------

  useEffect(() => {
    if (targetSchemas.length > 0) {
      setTargetSchema(
        targetSchemas[0].name
      );
    } else {
      setTargetSchema("");
    }

    setTargetTable("");
  }, [targetSchemas]);

  //--------------------------------------------------
  // Auto Select Source Table
  //--------------------------------------------------

  useEffect(() => {
    if (sourceTables.length > 0) {
      setSourceTable(
        sourceTables[0].name
      );
    } else {
      setSourceTable("");
    }
  }, [sourceTables]);

  //--------------------------------------------------
  // Auto Select Target Table
  //--------------------------------------------------

  useEffect(() => {
    if (targetTables.length > 0) {
      setTargetTable(
        targetTables[0].name
      );
    } else {
      setTargetTable("");
    }
  }, [targetTables]);

  //--------------------------------------------------
  // Source Connections
  //--------------------------------------------------

  const sourceConnections =
    useMemo(
      () =>
        connections.filter(
          (c) =>
            c.connection_role ===
            "SOURCE"
        ),
      [connections]
    );

  //--------------------------------------------------
  // Target Connections
  //--------------------------------------------------

  const targetConnections =
    useMemo(
      () =>
        connections.filter(
          (c) =>
            c.connection_role ===
            "TARGET"
        ),
      [connections]
    );

  //--------------------------------------------------
  // Checkbox
  //--------------------------------------------------

  const handleCheckbox =
    (field: keyof typeof tests) =>
    (
      event: React.ChangeEvent<HTMLInputElement>
    ) => {
      setTests({
        ...tests,
        [field]:
          event.target.checked,
      });
    };

  //--------------------------------------------------
  // Run Tests
  //--------------------------------------------------

  const handleRunTests = async () => {
    try {
      setLoading(true);

      const payload = {
        source_connection_id: sourceConnection,
        target_connection_id: targetConnection,

        source_schema: sourceSchema,
        target_schema: targetSchema,

        source_table: sourceTable,
        target_table: targetTable,

        tests,
      };

      console.log("QA Payload:", payload);

      const response = await runQATests(payload);

      setOverallStatus(response.overall_status);
      setResults(response.results);
    } catch (error: any) {
      console.error(error);

      if (error.response) {
        console.log("Backend Response:", error.response.data);
      }

      alert("Unable to execute QA Tests.");
    } finally {
      setLoading(false);
    }
  };
  //--------------------------------------------------
  // UI
  //--------------------------------------------------

  return (
    <Box
      sx={{
        maxWidth: 1300,
        mx: "auto",
        p: 3,
      }}
    >
      <Typography
        variant="h4"
        fontWeight="bold"
        gutterBottom
      >
        QA Test Builder
      </Typography>

      <Typography
        variant="body1"
        color="text.secondary"
        sx={{ mb: 4 }}
      >
        Configure the source and target datasets before executing QA validations.
      </Typography>

      <Grid container spacing={3}>

        {/* SOURCE DATASET */}

        <Grid item xs={12} md={6}>

          <Paper
            elevation={2}
            sx={{
              p: 3,
              borderRadius: 3,
              height: "100%",
            }}
          >

            <Typography
              variant="h6"
              fontWeight={700}
              gutterBottom
            >
              Source Dataset
            </Typography>

            <FormControl fullWidth sx={{ mb: 3 }}>
              <InputLabel>Source Connection</InputLabel>

              <Select
                value={sourceConnection}
                label="Source Connection"
                onChange={(e) =>
                  setSourceConnection(e.target.value)
                }
              >
                {sourceConnections.map((connection) => (
                  <MenuItem
                    key={connection.id}
                    value={connection.id}
                  >
                    {connection.name}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            <FormControl fullWidth sx={{ mb: 3 }}>
              <InputLabel>Source Schema</InputLabel>

              <Select
                value={sourceSchema}
                label="Source Schema"
                onChange={(e) => {
                  setSourceSchema(e.target.value);
                  setSourceTable("");
                }}
              >
                {sourceSchemas.map((schema) => (
                  <MenuItem
                    key={schema.name}
                    value={schema.name}
                  >
                    {schema.name}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            <FormControl fullWidth>
              <InputLabel>Source Table</InputLabel>

              <Select
                value={sourceTable}
                label="Source Table"
                onChange={(e) =>
                  setSourceTable(e.target.value)
                }
              >
                {sourceTables.map((table) => (
                  <MenuItem
                    key={table.name}
                    value={table.name}
                  >
                    {table.name}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

          </Paper>

        </Grid>

        {/* TARGET DATASET */}

        <Grid item xs={12} md={6}>

          <Paper
            elevation={2}
            sx={{
              p: 3,
              borderRadius: 3,
              height: "100%",
            }}
          >

            <Typography
              variant="h6"
              fontWeight={700}
              gutterBottom
            >
              Target Dataset
            </Typography>

            <FormControl fullWidth sx={{ mb: 3 }}>
              <InputLabel>Target Connection</InputLabel>

              <Select
                value={targetConnection}
                label="Target Connection"
                onChange={(e) =>
                  setTargetConnection(e.target.value)
                }
              >
                {targetConnections.map((connection) => (
                  <MenuItem
                    key={connection.id}
                    value={connection.id}
                  >
                    {connection.name}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            <FormControl fullWidth sx={{ mb: 3 }}>
              <InputLabel>Target Schema</InputLabel>

              <Select
                value={targetSchema}
                label="Target Schema"
                onChange={(e) => {
                  setTargetSchema(e.target.value);
                  setTargetTable("");
                }}
              >
                {targetSchemas.map((schema) => (
                  <MenuItem
                    key={schema.name}
                    value={schema.name}
                  >
                    {schema.name}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            <FormControl fullWidth>
              <InputLabel>Target Table</InputLabel>

              <Select
                value={targetTable}
                label="Target Table"
                onChange={(e) =>
                  setTargetTable(e.target.value)
                }
              >
                {targetTables.map((table) => (
                  <MenuItem
                    key={table.name}
                    value={table.name}
                  >
                    {table.name}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

          </Paper>

        </Grid>

      </Grid>

      <Divider sx={{ my: 4 }} />

      <Typography
        variant="h5"
        fontWeight={700}
        gutterBottom
      >
        Validation Rules
      </Typography>

  <Grid container spacing={3}>
  {/* LEFT COLUMN */}

  <Grid item xs={12} md={6}>

    <Paper
      elevation={2}
      sx={{
        p: 3,
        borderRadius: 3,
        height: "100%",
      }}
    >

      <Typography
        variant="h6"
        fontWeight={700}
        gutterBottom
      >
        Basic Validation
      </Typography>

      <FormControlLabel
        control={
          <Checkbox
            checked={tests.rowCount}
            onChange={handleCheckbox("rowCount")}
          />
        }
        label="Row Count Validation"
      />

      <FormControlLabel
        control={
          <Checkbox
            checked={tests.columnCount}
            onChange={handleCheckbox("columnCount")}
          />
        }
        label="Column Count Validation"
      />

      <FormControlLabel
        control={
          <Checkbox
            checked={tests.nullCheck}
            onChange={handleCheckbox("nullCheck")}
          />
        }
        label="Null Check"
      />

      <FormControlLabel
        control={
          <Checkbox
            checked={tests.duplicateCheck}
            onChange={handleCheckbox("duplicateCheck")}
          />
        }
        label="Duplicate Check"
      />

      <FormControlLabel
        control={
          <Checkbox
            checked={tests.schemaValidation}
            onChange={handleCheckbox("schemaValidation")}
          />
        }
        label="Schema Validation"
      />

      <FormControlLabel
        control={
          <Checkbox
            checked={tests.dataTypeValidation}
            onChange={handleCheckbox("dataTypeValidation")}
          />
        }
        label="Data Type Validation"
      />

      <FormControlLabel
        control={
          <Checkbox
            checked={tests.primaryKeyValidation}
            onChange={handleCheckbox("primaryKeyValidation")}
          />
        }
        label="Primary Key Validation"
      />

    </Paper>

  </Grid>

  {/* RIGHT COLUMN */}

  <Grid item xs={12} md={6}>

    <Paper
      elevation={2}
      sx={{
        p: 3,
        borderRadius: 3,
        height: "100%",
      }}
    >

      <Typography
        variant="h6"
        fontWeight={700}
        gutterBottom
      >
        Advanced Validation
      </Typography>

      <FormControlLabel
        control={
          <Checkbox
            checked={tests.aggregateValidation.enabled}
            onChange={(e) =>
              setTests({
                ...tests,
                aggregateValidation: {
                  ...tests.aggregateValidation,
                  enabled: e.target.checked,
                },
              })
            }
          />
        }
        label="Aggregate Validation"
      />

      {tests.aggregateValidation.enabled && (

        <>

          <FormControl
            fullWidth
            sx={{ mt: 2, mb: 2 }}
          >

            <InputLabel>
              Aggregate Function
            </InputLabel>

            <Select
              value={aggregateFunction}
              label="Aggregate Function"
              onChange={(e) => {

                setAggregateFunction(e.target.value);

                setTests({
                  ...tests,
                  aggregateValidation: {
                    ...tests.aggregateValidation,
                    function: e.target.value,
                  },
                });

              }}
            >
              <MenuItem value="SUM">SUM</MenuItem>
              <MenuItem value="AVG">AVG</MenuItem>
              <MenuItem value="MIN">MIN</MenuItem>
              <MenuItem value="MAX">MAX</MenuItem>
              <MenuItem value="COUNT">COUNT</MenuItem>
            </Select>

          </FormControl>

          <FormControl fullWidth>

            <InputLabel>
              Aggregate Column
            </InputLabel>

            <Select
              value={aggregateColumn}
              label="Aggregate Column"
              onChange={(e) => {

                setAggregateColumn(e.target.value);

                setTests({
                  ...tests,
                  aggregateValidation: {
                    enabled: true,
                    function: aggregateFunction,
                    column: e.target.value,
                  },
                });

              }}
            >
              {numericColumns.map((column: any) => (

                <MenuItem
                  key={column.name}
                  value={column.name}
                >
                  {column.name}
                </MenuItem>

              ))}
            </Select>

          </FormControl>

        </>

      )}

      <Divider sx={{ my: 3 }} />

      <FormControlLabel
        control={
          <Checkbox
            checked={tests.randomRecordValidation.enabled}
            onChange={(e) =>
              setTests({
                ...tests,
                randomRecordValidation: {
                  ...tests.randomRecordValidation,
                  enabled: e.target.checked,
                },
              })
            }
          />
        }
        label="Random Record Comparison"
      />

      {tests.randomRecordValidation.enabled && (

        <>

          <FormControl
            fullWidth
            sx={{ mt: 2 }}
          >

            <InputLabel>
              Key Column
            </InputLabel>

            <Select
              value={tests.randomRecordValidation.key_column}
              label="Key Column"
              onChange={(e) =>
                setTests({
                  ...tests,
                  randomRecordValidation: {
                    ...tests.randomRecordValidation,
                    key_column: e.target.value,
                  },
                })
              }
            >

              {sourceColumns.map((column: any) => (

                <MenuItem
                  key={column.name}
                  value={column.name}
                >
                  {column.name}
                </MenuItem>

              ))}

            </Select>

          </FormControl>

          <TextField
            fullWidth
            sx={{ mt: 2 }}
            type="number"
            label="Sample Size"
            value={tests.randomRecordValidation.sample_size}
            onChange={(e) =>
              setTests({
                ...tests,
                randomRecordValidation: {
                  ...tests.randomRecordValidation,
                  sample_size: Number(e.target.value),
                },
              })
            }
          />

        </>

      )}

    </Paper>

  </Grid>

  </Grid>

  <Divider sx={{ my: 4 }} />

  <Box
    sx={{
      display: "flex",
      justifyContent: "center",
      mb: 4,
    }}
  >
    <Button
      variant="contained"
      size="large"
      onClick={handleRunTests}
      disabled={loading}
      sx={{
        px: 8,
        py: 1.5,
        borderRadius: 2,
        fontWeight: 700,
        minWidth: 220,
      }}
    >
      {loading ? (
        <CircularProgress
          size={24}
          color="inherit"
        />
      ) : (
        "Run QA Tests"
      )}
    </Button>
  </Box>

  {/* ================================
        QA RESULTS
  ================================ */}

  {results.length > 0 && (

    <>

      <Typography
        variant="h5"
        fontWeight={700}
        gutterBottom
      >
        QA Test Results
      </Typography>

      <Alert
        severity={
          overallStatus === "PASS"
            ? "success"
            : "error"
        }
        sx={{ mb: 3 }}
      >
        Overall Status :
        <strong> {overallStatus}</strong>
      </Alert>

      <Paper
        elevation={2}
        sx={{
          p: 2,
          borderRadius: 3,
          mb: 3,
        }}
      >
        <Typography variant="subtitle1">
          Total Tests Executed :
          <strong> {results.length}</strong>
        </Typography>

        <Typography variant="subtitle1">
          Passed :
          <strong>
            {" "}
            {
              results.filter(
                (r) => r.status === "PASS"
              ).length
            }
          </strong>
        </Typography>

        <Typography variant="subtitle1">
          Failed :
          <strong>
            {" "}
            {
              results.filter(
                (r) => r.status === "FAIL"
              ).length
            }
          </strong>
        </Typography>
      </Paper>

      <TableContainer
        component={Paper}
        elevation={2}
        sx={{
          borderRadius: 3,
        }}
      >
        <Table>

          <TableHead>

            <TableRow>

              <TableCell>
                <strong>Test</strong>
              </TableCell>

              <TableCell>
                <strong>Status</strong>
              </TableCell>

              <TableCell>
                <strong>Source</strong>
              </TableCell>

              <TableCell>
                <strong>Target</strong>
              </TableCell>

              <TableCell>
                <strong>Message</strong>
              </TableCell>

            </TableRow>

          </TableHead>

          <TableBody>

            {results.map((result, index) => (

              <TableRow key={index}>

                <TableCell>
                  {result.test_name}
                </TableCell>

                <TableCell>

                  <Chip
                    label={result.status}
                    color={
                      result.status === "PASS"
                        ? "success"
                        : result.status === "FAIL"
                        ? "error"
                        : "warning"
                    }
                  />

                </TableCell>

                <TableCell>
                  {result.source_value ?? "-"}
                </TableCell>

                <TableCell>
                  {result.target_value ?? "-"}
                </TableCell>

                <TableCell>
                  {result.message}
                </TableCell>

              </TableRow>

            ))}

          </TableBody>

        </Table>
      </TableContainer>

    </>

  )}

  </Box>
  );
  };

export default QATestsPage;