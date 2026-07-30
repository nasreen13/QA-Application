import { useState } from "react";

import {
  Box,
  Typography,
  Paper,
  Table,
  TableHead,
  TableRow,
  TableCell,
  TableBody,
  Chip,
  CircularProgress,
  Button,
} from "@mui/material";

import { useExecutionHistory } from "../hooks/useExecutionHistory";
import ExecutionDetailsDialog from "../components/ExecutionDetailsDialog";

const TestExecutionPage = () => {
  const { data, isLoading, isError } = useExecutionHistory();

  const [selectedRunId, setSelectedRunId] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);

  const handleView = (runId: string) => {
    setSelectedRunId(runId);
    setDialogOpen(true);
  };

  const handleClose = () => {
    setDialogOpen(false);
    setSelectedRunId("");
  };

  if (isLoading) {
    return (
      <Box
        display="flex"
        justifyContent="center"
        mt={5}
      >
        <CircularProgress />
      </Box>
    );
  }

  if (isError) {
    return (
      <Typography color="error">
        Failed to load execution history.
      </Typography>
    );
  }

  return (
    <>
      <Box p={3}>
        <Typography
          variant="h4"
          fontWeight={700}
          mb={3}
        >
          Test Execution History
        </Typography>

        <Paper elevation={3}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Executed At</TableCell>
                <TableCell>Source Table</TableCell>
                <TableCell>Target Table</TableCell>
                <TableCell>Status</TableCell>
                <TableCell align="center">
                  Action
                </TableCell>
              </TableRow>
            </TableHead>

            <TableBody>
              {data && data.length > 0 ? (
                data.map((run) => (
                  <TableRow key={run.id}>
                    <TableCell>
                      {new Date(
                        run.executed_at
                      ).toLocaleString()}
                    </TableCell>

                    <TableCell>
                      {run.source_table}
                    </TableCell>

                    <TableCell>
                      {run.target_table}
                    </TableCell>

                    <TableCell>
                      <Chip
                        label={run.overall_status}
                        color={
                          run.overall_status ===
                          "PASS"
                            ? "success"
                            : "error"
                        }
                      />
                    </TableCell>

                    <TableCell align="center">
                      <Button
                        variant="contained"
                        size="small"
                        onClick={() =>
                          handleView(run.id)
                        }
                      >
                        View
                      </Button>
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell
                    colSpan={5}
                    align="center"
                  >
                    No execution history found.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </Paper>
      </Box>

      <ExecutionDetailsDialog
        open={dialogOpen}
        runId={selectedRunId}
        onClose={handleClose}
      />
    </>
  );
};

export default TestExecutionPage;