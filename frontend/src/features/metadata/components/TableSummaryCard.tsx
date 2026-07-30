import React from "react";

import {
  Box,
  Button,
  Chip,
  Divider,
  Paper,
  Stack,
  Typography,
} from "@mui/material";

import TableChartIcon from "@mui/icons-material/TableChart";
import StorageIcon from "@mui/icons-material/Storage";
import AccountTreeIcon from "@mui/icons-material/AccountTree";
import ViewColumnIcon from "@mui/icons-material/ViewColumn";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";

interface Props {
  databaseName?: string;
  schemaName?: string;
  tableName?: string;
  columnCount: number;

  connectionName?: string;
  connectionRole?: string;

  onUseAsSource?: () => void;
  onUseAsTarget?: () => void;
}

const TableSummaryCard: React.FC<Props> = ({
  databaseName,
  schemaName,
  tableName,
 columnCount,

  connectionName,
  connectionRole,

  onUseAsSource,
  onUseAsTarget,
}) => {
  return (
    <Paper
      elevation={3}
      sx={{
        p: 3,
        borderRadius: 3,
        height: "100%",
      }}
    >
      <Stack
        direction="row"
        spacing={1}
        alignItems="center"
        mb={2}
      >
        <TableChartIcon color="primary" />

        <Typography
          variant="h6"
          fontWeight={700}
        >
          Table Summary
        </Typography>
      </Stack>

      <Divider sx={{ mb: 3 }} />

      <Stack spacing={2.5}>
        <Box display="flex" alignItems="center" gap={1}>
          <StorageIcon color="action" />

          <Box>
            <Typography variant="caption">
              Database
            </Typography>

            <Typography fontWeight={600}>
              {databaseName || "-"}
            </Typography>
          </Box>
        </Box>

        <Box display="flex" alignItems="center" gap={1}>
          <AccountTreeIcon color="action" />

          <Box>
            <Typography variant="caption">
              Schema
            </Typography>

            <Typography fontWeight={600}>
              {schemaName || "-"}
            </Typography>
          </Box>
        </Box>

        <Box display="flex" alignItems="center" gap={1}>
          <TableChartIcon color="action" />

          <Box>
            <Typography variant="caption">
              Table
            </Typography>

            <Typography fontWeight={600}>
              {tableName || "-"}
            </Typography>
          </Box>
        </Box>

        <Box display="flex" alignItems="center" gap={1}>
          <ViewColumnIcon color="action" />

          <Box>
            <Typography variant="caption">
              Columns
            </Typography>

            <Chip
              color="primary"
              label={columnCount}
            />
          </Box>
        </Box>

        <Divider />

        <Box>
          <Typography variant="caption">
            Connection
          </Typography>

          <Typography fontWeight={600}>
            {connectionName || "-"}
          </Typography>
        </Box>

        <Box>
          <Typography variant="caption">
            Connection Role
          </Typography>

          <Chip
            color={
              connectionRole === "SOURCE"
                ? "primary"
                : "secondary"
            }
            label={connectionRole || "-"}
          />
        </Box>

        <Box>
          <Typography variant="caption">
            Validation Status
          </Typography>

          <Stack
            direction="row"
            spacing={1}
            alignItems="center"
          >
            <CheckCircleIcon color="success" />

            <Typography color="success.main">
              Ready for Validation
            </Typography>
          </Stack>
        </Box>

        <Divider />

        <Stack
          direction="row"
          spacing={2}
        >
          <Button
            fullWidth
            variant="contained"
            onClick={onUseAsSource}
          >
            Use as Source
          </Button>

          <Button
            fullWidth
            variant="outlined"
            onClick={onUseAsTarget}
          >
            Use as Target
          </Button>
        </Stack>
      </Stack>
    </Paper>
  );
};

export default TableSummaryCard;