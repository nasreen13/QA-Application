import React from "react";

import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Typography,
  Box,
  CircularProgress,
  Chip,
  Table,
  TableHead,
  TableRow,
  TableCell,
  TableBody,
  Divider,
} from "@mui/material";

import { useExecutionDetails } from "../hooks/useExecutionHistory";

interface ExecutionDetailsDialogProps {
  open: boolean;
  runId: string;
  onClose: () => void;
}

const ExecutionDetailsDialog: React.FC<
  ExecutionDetailsDialogProps
> = ({
  open,
  runId,
  onClose,
}) => {

  const {
    data,
    isLoading,
    isError,
  } = useExecutionDetails(
    runId,
    open && !!runId
  );

  return (
    <Dialog
      open={open}
      onClose={onClose}
      fullWidth
      maxWidth="lg"
    >
      <DialogTitle>
        QA Execution Details
      </DialogTitle>

      <DialogContent>

        {isLoading && (
          <Box
            display="flex"
            justifyContent="center"
            py={5}
          >
            <CircularProgress />
          </Box>
        )}

        {isError && (
          <Typography color="error">
            Failed to load execution details.
          </Typography>
        )}

        {!isLoading && !isError && data && (
          <>

            <Box mb={3}>

              <Typography>
                <strong>Run ID:</strong>{" "}
                {data.run.id}
              </Typography>

              <Typography>
                <strong>Executed At:</strong>{" "}
                {new Date(
                  data.run.executed_at
                ).toLocaleString()}
              </Typography>

              <Typography>
                <strong>Source:</strong>{" "}
                {data.run.source_table}
              </Typography>

              <Typography>
                <strong>Target:</strong>{" "}
                {data.run.target_table}
              </Typography>

              <Typography mt={1}>
                <strong>Status:</strong>{" "}
                <Chip
                  label={data.run.overall_status}
                  color={
                    data.run.overall_status === "PASS"
                      ? "success"
                      : "error"
                  }
                />
              </Typography>

            </Box>

            <Divider sx={{ mb: 2 }} />

            <Table>

              <TableHead>

                <TableRow>

                  <TableCell>
                    Test Name
                  </TableCell>

                  <TableCell>
                    Status
                  </TableCell>

                  <TableCell>
                    Source Value
                  </TableCell>

                  <TableCell>
                    Target Value
                  </TableCell>

                  <TableCell>
                    Message
                  </TableCell>

                </TableRow>

              </TableHead>

              <TableBody>

                {data.results.map((result) => (

                  <TableRow
                    key={result.id}
                  >

                    <TableCell>
                      {result.test_name}
                    </TableCell>

                    <TableCell>

                      <Chip
                        label={result.status}
                        color={
                          result.status === "PASS"
                            ? "success"
                            : "error"
                        }
                        size="small"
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

          </>
        )}

      </DialogContent>

      <DialogActions>

        <Button
          variant="contained"
          onClick={onClose}
        >
          Close
        </Button>

      </DialogActions>

    </Dialog>
  );
};

export default ExecutionDetailsDialog;