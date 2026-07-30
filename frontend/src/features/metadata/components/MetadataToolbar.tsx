import React from "react";

import {
  Box,
  Button,
  Divider,
  InputAdornment,
  MenuItem,
  Paper,
  TextField,
  ToggleButton,
  ToggleButtonGroup,
  Typography,
} from "@mui/material";

import StorageIcon from "@mui/icons-material/Storage";
import AccountTreeIcon from "@mui/icons-material/AccountTree";
import SearchIcon from "@mui/icons-material/Search";
import TableViewIcon from "@mui/icons-material/TableView";
import CodeIcon from "@mui/icons-material/Code";
import PlayArrowIcon from "@mui/icons-material/PlayArrow";

import type { SchemaInfo } from "../types/metadata";
import type { Connection } from "../../connections/types/connection";

interface MetadataToolbarProps {
  connections: Connection[];
  schemas: SchemaInfo[];

  selectedConnection: string;
  selectedSchema: string;

  search: string;

  viewMode: "TABLE" | "QUERY";

  onConnectionChange: (value: string) => void;
  onSchemaChange: (value: string) => void;
  onSearchChange: (value: string) => void;

  onViewModeChange: (
    value: "TABLE" | "QUERY"
  ) => void;

  onExecuteQuery: () => void;
}

const MetadataToolbar: React.FC<MetadataToolbarProps> = ({
  connections,
  schemas,

  selectedConnection,
  selectedSchema,

  search,

  viewMode,

  onConnectionChange,
  onSchemaChange,
  onSearchChange,

  onViewModeChange,

  onExecuteQuery,
}) => {
  return (
    <Paper
      elevation={3}
      sx={{
        p: 3,
        mb: 3,
        borderRadius: 3,
      }}
    >
      <Typography
        variant="h6"
        fontWeight={700}
        mb={2}
      >
        Metadata Explorer
      </Typography>

      <Divider sx={{ mb: 3 }} />

      <Box
        display="flex"
        gap={2}
        flexWrap="wrap"
        alignItems="center"
      >
        {/* Connection */}

        <TextField
          select
          fullWidth
          label="Connection"
          value={selectedConnection}
          sx={{
            minWidth: 250,
            flex: 1,
          }}
          onChange={(e) =>
            onConnectionChange(e.target.value)
          }
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <StorageIcon color="primary" />
              </InputAdornment>
            ),
          }}
        >
          {connections.length === 0 ? (
            <MenuItem disabled>
              No Connections
            </MenuItem>
          ) : (
            connections.map((connection) => (
              <MenuItem
                key={connection.id}
                value={connection.id}
              >
                {connection.name}
              </MenuItem>
            ))
          )}
        </TextField>

        {/* Schema */}

        <TextField
          select
          fullWidth
          label="Schema"
          value={selectedSchema}
          disabled={!selectedConnection}
          sx={{
            minWidth: 220,
            flex: 1,
          }}
          onChange={(e) =>
            onSchemaChange(e.target.value)
          }
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <AccountTreeIcon color="primary" />
              </InputAdornment>
            ),
          }}
        >
          {schemas.length === 0 ? (
            <MenuItem disabled>
              No Schemas
            </MenuItem>
          ) : (
            schemas.map((schema) => (
              <MenuItem
                key={schema.name}
                value={schema.name}
              >
                {schema.name}
              </MenuItem>
            ))
          )}
        </TextField>

        {/* Search */}

        {viewMode === "TABLE" && (
          <TextField
            fullWidth
            label="Search Tables"
            value={search}
            sx={{
              minWidth: 280,
              flex: 2,
            }}
            onChange={(e) =>
              onSearchChange(e.target.value)
            }
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon />
                </InputAdornment>
              ),
            }}
          />
        )}
      </Box>

      <Divider sx={{ my: 3 }} />

      <Box
        display="flex"
        justifyContent="space-between"
        alignItems="center"
        flexWrap="wrap"
        gap={2}
      >
        <ToggleButtonGroup
          exclusive
          value={viewMode}
          onChange={(_, value) => {
            if (value) {
              onViewModeChange(value);
            }
          }}
        >
          <ToggleButton value="TABLE">
            <TableViewIcon sx={{ mr: 1 }} />
            Browse Tables
          </ToggleButton>

          <ToggleButton value="QUERY">
            <CodeIcon sx={{ mr: 1 }} />
            SQL Query
          </ToggleButton>
        </ToggleButtonGroup>

        {viewMode === "QUERY" && (
          <Button
            variant="contained"
            startIcon={<PlayArrowIcon />}
            onClick={onExecuteQuery}
          >
            Execute Query
          </Button>
        )}
      </Box>
    </Paper>
  );
};

export default MetadataToolbar;