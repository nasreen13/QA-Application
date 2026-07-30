import React, { useState } from "react";
import { useParams } from "react-router-dom";

import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Paper,
  Typography,
  Divider,
  Chip,
} from "@mui/material";

import AddIcon from "@mui/icons-material/Add";
import StorageIcon from "@mui/icons-material/Storage";

import ConnectionDialog from "../components/ConnectionDialog";
import { useProjectConnections } from "../hooks/useConnections";

const ConnectionsPage: React.FC = () => {
  const { projectId } = useParams<{ projectId: string }>();
  console.log("Project ID from URL:", projectId);
  if (!projectId) {
  return (
    <Alert severity="error">
      No project selected.
    </Alert>
  );
}

  const {
    data: connections = [],
    isLoading,
    isError,
  } = useProjectConnections(projectId);

  const [dialogOpen, setDialogOpen] = useState(false);

  if (isLoading) {
    return (
      <Box
        display="flex"
        justifyContent="center"
        mt={8}
      >
        <CircularProgress />
      </Box>
    );
  }

  if (isError) {
    return (
      <Alert severity="error">
        Failed to load project connections.
      </Alert>
    );
  }

  return (
    <Box>

      {/* Header */}

      <Box
        display="flex"
        justifyContent="space-between"
        alignItems="center"
        mb={4}
      >
        <Box>
          <Typography
            variant="h5"
            fontWeight={700}
          >
            Connection Manager
          </Typography>

          <Typography
            variant="body2"
            color="text.secondary"
          >
            Configure Source and Target databases for this project.
          </Typography>
        </Box>

        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={() => setDialogOpen(true)}
        >
          Add Connection
        </Button>
      </Box>

      {/* Empty State */}

      {connections.length === 0 ? (
        <Paper
          sx={{
            p: 6,
            textAlign: "center",
          }}
        >
          <StorageIcon
            sx={{
              fontSize: 60,
              color: "text.disabled",
              mb: 2,
            }}
          />

          <Typography
            variant="h6"
            fontWeight={700}
          >
            No Connections
          </Typography>

          <Typography
            color="text.secondary"
            mt={1}
          >
            Add your Source and Target database
            connections to begin QA testing.
          </Typography>
        </Paper>
      ) : (
        <Paper sx={{ p: 3 }}>

          {connections.map((connection, index) => (
            <Box key={connection.id}>

              <Box
                display="flex"
                justifyContent="space-between"
                alignItems="center"
              >
                <Box>

                  <Typography
                    variant="h6"
                    fontWeight={700}
                  >
                    {connection.name}
                  </Typography>

                  <Typography color="text.secondary">
                    {connection.host}:{connection.port}
                  </Typography>

                </Box>

                <Box display="flex" gap={1}>

                  <Chip
                    label={connection.database_type}
                    color="primary"
                  />

                  <Chip
                    label={connection.connection_role}
                    color={
                      connection.connection_role === "SOURCE"
                        ? "success"
                        : "warning"
                    }
                  />

                </Box>

              </Box>

              <Typography mt={2}>
                Database : {connection.database_name}
              </Typography>

              <Typography>
                Username : {connection.username}
              </Typography>

              <Typography>
                Status : {connection.status}
              </Typography>

              {index !== connections.length - 1 && (
                <Divider sx={{ my: 3 }} />
              )}

            </Box>
          ))}

        </Paper>
      )}

      <ConnectionDialog
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
        projectId={projectId}
      />

    </Box>
  );
};

export default ConnectionsPage;