import React from "react";

import {
  Box,
  Chip,
  Divider,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Paper,
  Typography,
} from "@mui/material";

import TableChartIcon from "@mui/icons-material/TableChart";
import InboxIcon from "@mui/icons-material/Inbox";

import type { TableInfo } from "../types/metadata";

interface TableListProps {
  tables: TableInfo[];
  selectedTable: string;
  onSelectTable: (table: string) => void;
}

const TableList: React.FC<TableListProps> = ({
  tables,
  selectedTable,
  onSelectTable,
}) => {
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
          position: "sticky",
          top: 0,
          bgcolor: "background.paper",
          zIndex: 1,
        }}
      >
        <Typography
          variant="h6"
          fontWeight={700}
        >
          Tables
        </Typography>

        <Typography
          variant="body2"
          color="text.secondary"
        >
          {tables.length} table
          {tables.length !== 1 ? "s" : ""} found
        </Typography>
      </Box>

      <Divider />

      {/* Empty State */}

      {tables.length === 0 ? (
        <Box
          flex={1}
          display="flex"
          flexDirection="column"
          justifyContent="center"
          alignItems="center"
          gap={2}
        >
          <InboxIcon
            sx={{
              fontSize: 50,
              color: "text.disabled",
            }}
          />

          <Typography color="text.secondary">
            No tables found.
          </Typography>
        </Box>
      ) : (
        <List
          disablePadding
          sx={{
            overflowY: "auto",
            flex: 1,
          }}
        >
          {tables.map((table) => (
            <ListItemButton
              key={table.name}
              selected={
                selectedTable === table.name
              }
              onClick={() =>
                onSelectTable(table.name)
              }
              sx={{
                borderLeft:
                  selectedTable === table.name
                    ? "4px solid"
                    : "4px solid transparent",

                borderColor: "primary.main",

                "&.Mui-selected": {
                  bgcolor: "action.selected",
                },

                "&:hover": {
                  bgcolor: "action.hover",
                },
              }}
            >
              <ListItemIcon>
                <TableChartIcon
                  color="primary"
                />
              </ListItemIcon>

              <ListItemText
                primary={table.name}
                secondaryTypographyProps={{
                  component: "div",
                }}
                secondary={
                  <Chip
                    label={table.table_type}
                    size="small"
                    variant="outlined"
                  />
                }
              />
            </ListItemButton>
          ))}
        </List>
      )}
    </Paper>
  );
};

export default TableList;