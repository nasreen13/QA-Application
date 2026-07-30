import React from "react";

import {
  Alert,
  Box,
  Paper,
  Typography,
} from "@mui/material";

import { DataGrid } from "@mui/x-data-grid";
import type { GridColDef } from "@mui/x-data-grid";

interface QueryResultGridProps {
  columns: string[];
  rows: any[][];
}

const QueryResultGrid: React.FC<
  QueryResultGridProps
> = ({
  columns,
  rows,
}) => {

  //--------------------------------------------------
  // Convert API Response
  //--------------------------------------------------

  const gridColumns: GridColDef[] =
    columns.map((column) => ({
      field: column,
      headerName: column,
      flex: 1,
      minWidth: 150,
    }));

  const gridRows = rows.map(
    (row, index) => {
      const record: any = {
        id: index + 1,
      };

      columns.forEach((column, i) => {
        record[column] = row[i];
      });

      return record;
    }
  );

  //--------------------------------------------------

  if (columns.length === 0) {
    return (
      <Paper
        elevation={3}
        sx={{
          p: 4,
          borderRadius: 3,
        }}
      >
        <Alert severity="info">
          Execute a SQL query to view the
          results.
        </Alert>
      </Paper>
    );
  }

  //--------------------------------------------------

  return (
    <Paper
      elevation={3}
      sx={{
        mt: 3,
        p: 2,
        borderRadius: 3,
      }}
    >
      <Box
        display="flex"
        justifyContent="space-between"
        mb={2}
      >
        <Typography
          variant="h6"
          fontWeight={700}
        >
          Query Results
        </Typography>

        <Typography
          variant="body2"
          color="text.secondary"
        >
          {gridRows.length} Row(s)
        </Typography>
      </Box>

      <DataGrid
        autoHeight
        rows={gridRows}
        columns={gridColumns}
        pageSizeOptions={[10,25,50,100]}
        disableRowSelectionOnClick
      />
    </Paper>
  );
};

export default QueryResultGrid;
