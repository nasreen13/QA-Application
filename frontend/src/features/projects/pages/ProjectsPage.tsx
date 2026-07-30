import React, { useState } from "react";


import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Snackbar,
  Typography,
} from "@mui/material";

import AddIcon from "@mui/icons-material/Add";

import type { Project } from "../types/project";

import {
  useDeleteProject,
  useProjects,
} from "../hooks/useProjects";

import CreateProjectDialog from "../components/CreateProjectDialog";
import ProjectTable from "../components/ProjectTable";

const ProjectsPage: React.FC = () => {


  const {
    data: projects = [],
    isLoading,
    isError,
    error,
  } = useProjects();

  const deleteMutation = useDeleteProject();

  const [dialogOpen, setDialogOpen] = useState(false);

  const [selectedProject, setSelectedProject] =
    useState<Project | null>(null);

  const [successMessage, setSuccessMessage] =
    useState("");

  const handleCreate = () => {
    setSelectedProject(null);
    setDialogOpen(true);
  };

  const handleEdit = (project: Project) => {
    setSelectedProject(project);
    setDialogOpen(true);
  };

  const handleDelete = async (
    project: Project
  ) => {
    const confirmDelete = window.confirm(
      `Delete "${project.name}"?`
    );

    if (!confirmDelete) return;

    try {
      await deleteMutation.mutateAsync(project.id);

      setSuccessMessage(
        "Project deleted successfully."
      );
    } catch (err) {
      console.error(err);
    }
  };


  const handleCloseDialog = () => {
    setDialogOpen(false);
    setSelectedProject(null);
  };

  if (isLoading) {
    return (
      <Box
        sx={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          height: "70vh",
        }}
      >
        <CircularProgress />
      </Box>
    );
  }

  if (isError) {
    return (
      <Box p={3}>
        <Alert severity="error">
          {(error as Error)?.message ??
            "Unable to load projects."}
        </Alert>
      </Box>
    );
  }

  return (
    <>
      <Box p={3}>

        <Box
          display="flex"
          justifyContent="space-between"
          alignItems="center"
          mb={4}
        >
          <Box>
            <Typography
              variant="h4"
              fontWeight={700}
            >
              Projects
            </Typography>

            <Typography
              variant="body2"
              color="text.secondary"
            >
              Manage your Data QA Projects
            </Typography>
          </Box>

          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={handleCreate}
          >
            New Project
          </Button>
        </Box>

        <ProjectTable
          projects={projects}
          onEdit={handleEdit}
          onDelete={handleDelete}
        />

      </Box>

      <CreateProjectDialog
        open={dialogOpen}
        onClose={handleCloseDialog}
        project={selectedProject}
      />

      <Snackbar
        open={successMessage.length > 0}
        autoHideDuration={2500}
        onClose={() =>
          setSuccessMessage("")
        }
        message={successMessage}
      />
    </>
  );
};

export default ProjectsPage;