import React, { useEffect, useState } from "react";
import {
  Alert,
  Button,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Stack,
  TextField,
  Typography,
  MenuItem,
} from "@mui/material";

import { useCreateProject, useUpdateProject } from "../hooks/useProjects";
import type { Project } from "../types/project";

interface CreateProjectDialogProps {
  open: boolean;
  onClose: () => void;
  project?: Project | null;
}

const CreateProjectDialog: React.FC<CreateProjectDialogProps> = ({
  open,
  onClose,
  project,
}) => {
  const createMutation = useCreateProject();
  const updateMutation = useUpdateProject();

  const isEditMode = Boolean(project);

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [status, setStatus] = useState("Active");

  const [errors, setErrors] = useState({
    name: "",
  });

  useEffect(() => {
    if (open) {
      if (project) {
        setName(project.name);
        setDescription(project.description ?? "");
        setStatus(project.status);
      } else {
        setName("");
        setDescription("");
        setStatus("Active");
      }

      setErrors({
        name: "",
      });
    }
  }, [open, project]);

  const validate = () => {
    let valid = true;

    const newErrors = {
      name: "",
    };

    if (!name.trim()) {
      newErrors.name = "Project name is required";
      valid = false;
    } else if (name.trim().length < 3) {
      newErrors.name = "Minimum 3 characters";
      valid = false;
    }

    setErrors(newErrors);

    return valid;
  };

  const handleSubmit = async () => {
    if (!validate()) return;

    try {
      if (isEditMode && project) {
        await updateMutation.mutateAsync({
          id: project.id,
          data: {
            name,
            description,
            status,
          },
        });
      } else {
        await createMutation.mutateAsync({
          name,
          description,
        });
      }

      onClose();
    } catch (err) {
      console.error(err);
    }
  };

  const loading =
    createMutation.isPending || updateMutation.isPending;

  return (
    <Dialog
      open={open}
      onClose={() => {
        if (!loading) onClose();
      }}
      maxWidth="sm"
      fullWidth
    >
      <DialogTitle>
        <Typography variant="h6" fontWeight={700}>
          {isEditMode ? "Edit Project" : "Create New Project"}
        </Typography>
      </DialogTitle>

      <DialogContent>
        <Stack spacing={3} mt={1}>
          {(createMutation.isError || updateMutation.isError) && (
            <Alert severity="error">
              Something went wrong.
            </Alert>
          )}

          <TextField
            label="Project Name"
            value={name}
            fullWidth
            required
            error={!!errors.name}
            helperText={errors.name}
            onChange={(e) => setName(e.target.value)}
          />

          <TextField
            label="Description"
            value={description}
            fullWidth
            multiline
            rows={4}
            onChange={(e) => setDescription(e.target.value)}
          />

          {isEditMode && (
            <TextField
              select
              label="Status"
              value={status}
              onChange={(e) => setStatus(e.target.value)}
            >
              <MenuItem value="Active">Active</MenuItem>
              <MenuItem value="Draft">Draft</MenuItem>
              <MenuItem value="Archived">Archived</MenuItem>
            </TextField>
          )}
        </Stack>
      </DialogContent>

      <DialogActions sx={{ p: 3 }}>
        <Button
          onClick={onClose}
          disabled={loading}
        >
          Cancel
        </Button>

        <Button
          variant="contained"
          onClick={handleSubmit}
          disabled={loading}
        >
          {loading ? (
            <>
              <CircularProgress
                size={18}
                color="inherit"
                sx={{ mr: 1 }}
              />
              Saving...
            </>
          ) : isEditMode ? (
            "Update Project"
          ) : (
            "Create Project"
          )}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default CreateProjectDialog;