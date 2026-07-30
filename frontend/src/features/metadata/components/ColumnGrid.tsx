import React from "react";

import {
  Box,
  Chip,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
} from "@mui/material";

import ViewColumnIcon from "@mui/icons-material/ViewColumn";
import InboxIcon from "@mui/icons-material/Inbox";

import type { ColumnInfo } from "../types/metadata";

interface ColumnGridProps {
  columns: ColumnInfo[];
}

const ColumnGrid: React.FC<ColumnGridProps> = ({
  columns,
}) => {

  if (columns.length === 0) {
    return (
      <Paper
        elevation={2}
        sx={{
          height: 650,
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
        }}
      >
        <Box textAlign="center">
          <InboxIcon
            sx={{
              fontSize: 60,
              color: "text.disabled",
              mb: 2,
            }}
          />

          <Typography variant="h6">
            No Columns Found
          </Typography>

          <Typography color="text.secondary">
            Select a table to view its columns.
          </Typography>
        </Box>
      </Paper>
    );
  }

  return (
    <Paper
      elevation={2}
      sx={{
        height: 650,
        display: "flex",
        flexDirection: "column",
      }}
    >
      {/* Header */}

      <Box
        sx={{
          p: 2,
          display: "flex",
          alignItems: "center",
          gap: 1,
          borderBottom: 1,
          borderColor: "divider",
        }}
      >
        <ViewColumnIcon color="primary" />

        <Typography
          variant="h6"
          fontWeight={700}
        >
          Columns
        </Typography>

        <Chip
          label={`${columns.length} Columns`}
          color="primary"
          size="small"
          sx={{
            ml: "auto",
          }}
        />
      </Box>

      <TableContainer
        sx={{
          flex: 1,
          overflow: "auto",
        }}
      >
        <Table stickyHeader>

          <TableHead>
            <TableRow>

              <TableCell>
                <strong>Column</strong>
              </TableCell>

              <TableCell>
                <strong>Data Type</strong>
              </TableCell>

              <TableCell>
                <strong>Nullable</strong>
              </TableCell>

              <TableCell>
                <strong>Length</strong>
              </TableCell>

              <TableCell>
                <strong>Precision</strong>
              </TableCell>

              <TableCell>
                <strong>Scale</strong>
              </TableCell>

            </TableRow>
          </TableHead>

          <TableBody>

            {columns.map((column) => (

              <TableRow
                key={column.name}
                hover
              >

                <TableCell>
                  {column.name}
                </TableCell>

                <TableCell>

                  <Chip
                    label={column.data_type}
                    variant="outlined"
                    size="small"
                    color="primary"
                  />

                </TableCell>

                <TableCell>

                  <Chip
                    label={
                      column.nullable
                        ? "YES"
                        : "NO"
                    }
                    color={
                      column.nullable
                        ? "warning"
                        : "success"
                    }
                    size="small"
                  />

                </TableCell>

                <TableCell>
                  {column.max_length ?? "-"}
                </TableCell>

                <TableCell>
                  {column.precision ?? "-"}
                </TableCell>

                <TableCell>
                  {column.scale ?? "-"}
                </TableCell>

              </TableRow>

            ))}

          </TableBody>

        </Table>
      </TableContainer>
    </Paper>
  );
};

export default ColumnGrid;