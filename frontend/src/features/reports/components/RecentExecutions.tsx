import {
  Card,
  CardContent,
  Chip,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
  Box,
  Stack,
  Divider,
} from "@mui/material";

import HistoryToggleOffRoundedIcon from "@mui/icons-material/HistoryToggleOffRounded";
import InboxRoundedIcon from "@mui/icons-material/InboxRounded";
import type { RecentExecution } from "../types";

interface Props {
  data: RecentExecution[];
}

const RecentExecutions = ({ data }: Props) => {

  return (
    <Card
      elevation={0}
      sx={{
        borderRadius: 4,
        border: "1px solid",
        borderColor: "divider",
        height: "100%",
        background: (theme) =>
          theme.palette.mode === "dark"
            ? "linear-gradient(145deg, rgba(30, 30, 30, 0.6) 0%, rgba(20, 20, 20, 0.6) 100%)"
            : "linear-gradient(145deg, rgba(255, 255, 255, 0.8) 0%, rgba(245, 247, 250, 0.8) 100%)",
      }}
    >
      <CardContent sx={{ p: 3 }}>
        <Stack
          direction="row"
          spacing={1.5}
          alignItems="center"
          mb={2}
        >
          <HistoryToggleOffRoundedIcon
            color="primary"
            fontSize="medium"
          />

          <Typography
            variant="h6"
            fontWeight={700}
          >
            Recent Executions
          </Typography>
        </Stack>

        <Divider sx={{ mb: 2 }} />

        {data.length === 0 ? (
          <Box
            display="flex"
            flexDirection="column"
            justifyContent="center"
            alignItems="center"
            height={280}
            textAlign="center"
          >
            <InboxRoundedIcon
              sx={{ fontSize: 48, color: "text.secondary", mb: 1.5, opacity: 0.5 }}
            />
            <Typography variant="body1" fontWeight={600} color="text.secondary">
              No executions found
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ maxWidth: 300, mt: 0.5 }}>
              Try adjusting your filter search criteria to find relevant QA executions.
            </Typography>
          </Box>
        ) : (
          <TableContainer sx={{ maxHeight: 380 }}>
            <Table stickyHeader size="small">
              <TableHead>
                <TableRow>
                  <TableCell sx={{ fontWeight: 600, bgcolor: "background.paper", py: 1.5 }}>Run ID</TableCell>
                  <TableCell sx={{ fontWeight: 600, bgcolor: "background.paper", py: 1.5 }}>Source Table</TableCell>
                  <TableCell sx={{ fontWeight: 600, bgcolor: "background.paper", py: 1.5 }}>Target Table</TableCell>
                  <TableCell sx={{ fontWeight: 600, bgcolor: "background.paper", py: 1.5 }}>Status</TableCell>
                  <TableCell sx={{ fontWeight: 600, bgcolor: "background.paper", py: 1.5 }}>Executed At</TableCell>
                </TableRow>
              </TableHead>

              <TableBody>
                {data.map((run) => (
                  <TableRow
                    key={run.run_id}
                    hover
                    sx={{
                      "&:last-child td, &:last-child th": { border: 0 },
                      transition: "background-color 0.2s",
                    }}
                  >
                    <TableCell sx={{ fontFamily: "monospace", color: "primary.light", fontWeight: 500 }}>
                      {run.run_id ? `${run.run_id.slice(0, 8)}...` : "N/A"}
                    </TableCell>

                    <TableCell sx={{ fontWeight: 500 }}>
                      {run.source_table}
                    </TableCell>

                    <TableCell sx={{ fontWeight: 500 }}>
                      {run.target_table}
                    </TableCell>

                    <TableCell>
                      <Chip
                        label={run.status}
                        color={run.status.toUpperCase() === "PASS" ? "success" : "error"}
                        size="small"
                        sx={{
                          fontWeight: 600,
                          fontSize: "0.7rem",
                          height: 20,
                          borderRadius: "6px",
                          px: 0.5,
                        }}
                      />
                    </TableCell>

                    <TableCell sx={{ color: "text.secondary", fontSize: "0.8rem" }}>
                      {run.executed_at}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        )}
      </CardContent>
    </Card>
  );
};

export default RecentExecutions;