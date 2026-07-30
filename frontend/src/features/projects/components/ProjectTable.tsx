import React from "react";
import { useNavigate } from "react-router-dom";

import {
  Box,
  Chip,
  IconButton,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Tooltip,
  Typography,
  Button,
} from "@mui/material";

import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import LaunchIcon from "@mui/icons-material/Launch";
import FolderIcon from "@mui/icons-material/Folder";

import type { Project } from "../types/project";

interface ProjectTableProps {
  projects: Project[];
  onEdit: (project: Project) => void;
  onDelete: (project: Project) => void;
}

const getStatusColor = (
  status: string
): "success" | "warning" | "default" => {
  switch (status.toLowerCase()) {
    case "active":
      return "success";

    case "draft":
      return "warning";

    default:
      return "default";
  }
};

const ProjectTable: React.FC<ProjectTableProps> = ({
  projects,
  onEdit,
  onDelete,
}) => {
  const navigate = useNavigate();

  if (projects.length === 0) {
    return (
      <Paper
        sx={{
          p: 8,
          textAlign: "center",
          borderRadius: 3,
        }}
      >
        <FolderIcon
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
          No Projects Yet
        </Typography>

        <Typography color="text.secondary">
          Click <strong>New Project</strong> to create your
          first project.
        </Typography>
      </Paper>
    );
  }

  return (
    <TableContainer component={Paper}>
      <Table>

        <TableHead>

          <TableRow>

            <TableCell>
              <strong>Project</strong>
            </TableCell>

            <TableCell>
              <strong>Description</strong>
            </TableCell>

            <TableCell>
              <strong>Status</strong>
            </TableCell>

            <TableCell>
              <strong>Created</strong>
            </TableCell>

            <TableCell align="center">
              <strong>Open</strong>
            </TableCell>

            <TableCell align="center">
              <strong>Actions</strong>
            </TableCell>

          </TableRow>

        </TableHead>

        <TableBody>

          {projects.map((project) => (

            <TableRow
              key={project.id}
              hover
            >

              <TableCell>

                <Box>

                  <Typography fontWeight={700}>
                    {project.name}
                  </Typography>

                  <Typography
                    variant="caption"
                    color="text.secondary"
                  >
                    {project.id.slice(0, 8)}
                  </Typography>

                </Box>

              </TableCell>

              <TableCell>
                {project.description || "-"}
              </TableCell>

              <TableCell>

                <Chip
                  label={project.status}
                  color={getStatusColor(project.status)}
                  size="small"
                />

              </TableCell>

              <TableCell>

                {new Date(
                  project.created_at
                ).toLocaleDateString()}

              </TableCell>

              <TableCell align="center">

                <Button
                  variant="contained"
                  size="small"
                  endIcon={<LaunchIcon />}
                  onClick={() =>
                    navigate(`/projects/${project.id}`)
                  }
                >
                  Open
                </Button>

              </TableCell>

              <TableCell align="center">

                <Tooltip title="Edit">

                  <IconButton
                    color="primary"
                    onClick={() => onEdit(project)}
                  >
                    <EditIcon />
                  </IconButton>

                </Tooltip>

                <Tooltip title="Delete">

                  <IconButton
                    color="error"
                    onClick={() => onDelete(project)}
                  >
                    <DeleteIcon />
                  </IconButton>

                </Tooltip>

              </TableCell>

            </TableRow>

          ))}

        </TableBody>

      </Table>
    </TableContainer>
  );
};

export default ProjectTable;