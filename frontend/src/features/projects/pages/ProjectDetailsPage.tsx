import React from "react";
import { Outlet, useLocation, useNavigate, useParams } from "react-router-dom";

import {
  Box,
  Button,
  Paper,
  Tab,
  Tabs,
  Typography,
} from "@mui/material";

import ArrowBackIcon from "@mui/icons-material/ArrowBack";

const ProjectDetailsPage: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const { projectId } = useParams();

  //--------------------------------------------------
  // Current Tab
  //--------------------------------------------------

  const currentTab = (() => {
    if (location.pathname.includes("/connections")) return 0;
    if (location.pathname.includes("/metadata")) return 1;
    if (location.pathname.includes("/qa-tests")) return 2;
    if (location.pathname.includes("/executions")) return 3;
    if (location.pathname.includes("/reports")) return 4;

    return 0;
  })();

  //--------------------------------------------------
  // Tab Navigation
  //--------------------------------------------------

  const handleTabChange = (
    _: React.SyntheticEvent,
    value: number
  ) => {
    switch (value) {
      case 0:
        navigate(`/projects/${projectId}/connections`);
        break;

      case 1:
        navigate(`/projects/${projectId}/metadata`);
        break;

      case 2:
        navigate(`/projects/${projectId}/qa-tests`);
        break;

      case 3:
        navigate(`/projects/${projectId}/executions`);
        break;

      case 4:
        navigate(`/projects/${projectId}/reports`);
        break;

      default:
        break;
    }
  };

  return (
    <Box p={3}>
      <Button
        startIcon={<ArrowBackIcon />}
        onClick={() => navigate("/projects")}
        sx={{ mb: 3 }}
      >
        Back
      </Button>

      <Typography
        variant="h4"
        fontWeight={700}
      >
        Project Workspace
      </Typography>

      <Typography
        color="text.secondary"
        mb={3}
      >
        Project ID : {projectId}
      </Typography>

      <Paper sx={{ mb: 3 }}>
        <Tabs
          value={currentTab}
          onChange={handleTabChange}
          variant="scrollable"
        >
          <Tab label="Connections" />
          <Tab label="Metadata" />
          <Tab label="QA Tests" />
          <Tab label="Executions" />
          <Tab label="Reports" />
        </Tabs>
      </Paper>

      <Outlet />
    </Box>
  );
};

export default ProjectDetailsPage;