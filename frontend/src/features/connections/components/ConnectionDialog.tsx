import React, { useEffect, useState } from "react";
import { DATABASE_DEFAULTS } from "../constants/databaseDefaults";
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  MenuItem,
  Stack,
  TextField,
  Typography,
} from "@mui/material";

import {
  useCreateConnection,
  useTestConnection,
} from "../hooks/useConnections";

import type { CreateConnectionRequest } from "../types/connection";

interface ConnectionDialogProps {
  open: boolean;
  onClose: () => void;
  projectId: string;
}

const databaseTypes = [
  "PostgreSQL",
  "MySQL",
  "SQL Server",
  "Oracle",
  "Snowflake",
];

const connectionRoles = [
  "SOURCE",
  "TARGET",
];


const ConnectionDialog: React.FC<
  ConnectionDialogProps
> = ({
  open,
  onClose,
  projectId,
}) => {

  const createMutation = useCreateConnection();
  const testMutation = useTestConnection();

  const initialForm: CreateConnectionRequest = {
    project_id: projectId,
    name: "",
    database_type: "PostgreSQL",
    connection_role: "SOURCE",
    host: "",
    port: 5432,
    database_name: "",
    username: "",
    password: "",
  };

  const [form, setForm] =
    useState<CreateConnectionRequest>(
      initialForm
    );

  const [result, setResult] =
    useState<{
      success: boolean;
      message: string;
    } | null>(null);

  useEffect(() => {

    if (!open) return;

    setForm({
      ...initialForm,
      project_id: projectId,
    });

    setResult(null);

  }, [open, projectId]);

  const handleChange = (
  e: React.ChangeEvent<HTMLInputElement>
) => {
  const { name, value } = e.target;

  setResult(null);

  setForm((prev) => {
    if (name === "database_type") {
      return {
        ...prev,
        database_type: value,
        port:
          DATABASE_DEFAULTS[value]?.port ??
          prev.port,
      };
    }

    return {
      ...prev,
      [name]:
        name === "port"
          ? Number(value)
          : value,
    };
  });
};

  const isFormValid =
    form.name.trim() !== "" &&
    form.host.trim() !== "" &&
    form.database_name.trim() !== "" &&
    form.username.trim() !== "" &&
    form.password.trim() !== "" &&
    form.port >= 1 &&
    form.port <= 65535;

  const handleTest = async () => {

    setResult(null);

    try {

      const response =
        await testMutation.mutateAsync({
          database_type:
            form.database_type,
          host: form.host,
          port: form.port,
          database_name:
            form.database_name,
          username:
            form.username,
          password:
            form.password,
        });

      setResult(response);

    } catch {

      setResult({
        success: false,
        message:
          "Unable to connect to the database.",
      });

    }
  };

  const handleSave = async () => {

  if (!result || !result.success) {
    return;
  }

  console.log("Project ID:", projectId);
  console.log("Form:", form);

  try {
    await createMutation.mutateAsync(form);
    onClose();
  } catch (err: any) {
    console.log(err.response?.data);
    console.error(err);
  }
};

  const loading =
    createMutation.isPending ||
    testMutation.isPending;
  return (
  <Dialog
    open={open}
    onClose={() => !loading && onClose()}
    fullWidth
    maxWidth="md"
  >
    <DialogTitle>
      <Typography variant="h6" fontWeight={700}>
        Add Database Connection
      </Typography>
    </DialogTitle>

    <Divider />

    <DialogContent>

      <Stack spacing={3} mt={2}>

        {result && (
          <Alert
            severity={
              result.success
                ? "success"
                : "error"
            }
          >
            {result.message}
          </Alert>
        )}

        <Box
          display="grid"
          gridTemplateColumns="repeat(2,1fr)"
          gap={2}
        >

          <TextField
            label="Connection Name"
            name="name"
            value={form.name}
            onChange={handleChange}
            error={form.name.trim() === ""}
            helperText={
              form.name.trim() === ""
                ? "Connection Name is required"
                : ""
            }
            fullWidth
          />

          <TextField
  select
  label="Database Type"
  name="database_type"
  value={form.database_type}
  onChange={handleChange}
  fullWidth
>
  {databaseTypes.map((db) => (
    <MenuItem
      key={db}
      value={db}
    >
      {db}
    </MenuItem>
  ))}
</TextField>

          <TextField
            select
            label="Connection Role"
            name="connection_role"
            value={form.connection_role}
            onChange={handleChange}
            fullWidth
          >
            {connectionRoles.map((role) => (
              <MenuItem
                key={role}
                value={role}
              >
                {role}
              </MenuItem>
            ))}
          </TextField>

          <TextField
            label="Host"
            name="host"
            value={form.host}
            onChange={handleChange}
            error={form.host.trim() === ""}
            helperText={
              form.host.trim() === ""
                ? "Host is required"
                : ""
            }
            fullWidth
          />

          <TextField
            type="number"
            label="Port"
            name="port"
            value={form.port}
            onChange={handleChange}
            fullWidth
          />

          <TextField
            label="Database Name"
            name="database_name"
            value={form.database_name}
            onChange={handleChange}
            error={
              form.database_name.trim() === ""
            }
            helperText={
              form.database_name.trim() === ""
                ? "Database Name is required"
                : ""
            }
            fullWidth
          />

          <TextField
            label="Username"
            name="username"
            value={form.username}
            onChange={handleChange}
            error={
              form.username.trim() === ""
            }
            helperText={
              form.username.trim() === ""
                ? "Username is required"
                : ""
            }
            fullWidth
          />

          <TextField
            type="password"
            label="Password"
            name="password"
            value={form.password}
            onChange={handleChange}
            autoComplete="new-password"
            error={
              form.password.trim() === ""
            }
            helperText={
              form.password.trim() === ""
                ? "Password is required"
                : ""
            }
            fullWidth
          />

        </Box>

      </Stack>

    </DialogContent>

    <Divider />

    <DialogActions sx={{ p: 3 }}>

      <Button
        variant="outlined"
        onClick={handleTest}
        disabled={
          loading ||
          !isFormValid
        }
      >
        {testMutation.isPending ? (
          <>
            <CircularProgress
              size={18}
              sx={{ mr: 1 }}
            />
            Testing...
          </>
        ) : (
          "Test Connection"
        )}
      </Button>

      <Box flexGrow={1} />

      <Button
        onClick={onClose}
        disabled={loading}
      >
        Cancel
      </Button>

      <Button
        variant="contained"
        onClick={handleSave}
        disabled={
          loading ||
          !result ||
          !result.success
        }
      >
        {createMutation.isPending ? (
          <>
            <CircularProgress
              size={18}
              sx={{ mr: 1 }}
            />
            Saving...
          </>
        ) : (
          "Save Connection"
        )}
      </Button>

    </DialogActions>

  </Dialog>
);
};

export default ConnectionDialog;