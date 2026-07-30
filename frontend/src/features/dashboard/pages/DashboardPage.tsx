import React, { useState, useEffect } from "react";
import {
  Box,
  Grid,
  Card,
  CardContent,
  Typography,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Chip,
  Skeleton,
  TextField,
  MenuItem,
  Select,
  FormControl,
  InputLabel,
} from "@mui/material";
import {
  FolderOpen as ProjectIcon,
  Cable as ConnectionIcon,
  TaskAlt as SuccessIcon,
  Warning as WarningIcon,
  QueryBuilder as ClockIcon,
} from "@mui/icons-material";
import api from "../../../services/api";

interface AuditLog {
  id: string;
  user_email: string | null;
  action: string;
  status: string;
  timestamp: string;
  metadata: any;
}

const DashboardPage: React.FC = () => {
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  // Filter states
  const [searchTerm, setSearchTerm] = useState("");
  const [actionFilter, setActionFilter] = useState("ALL");

  const fetchAuditLogs = async () => {
    try {
      setLoading(true);
      const response = await api.get("/api/v1/audit-logs");
      setLogs(response.data);
    } catch (err: any) {
      setError("Failed to retrieve platform audit logs.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAuditLogs();
  }, []);

  // Filter logic
  const filteredLogs = logs.filter((log) => {
    const matchesSearch =
      log.user_email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      log.action.toLowerCase().includes(searchTerm.toLowerCase()) ||
      JSON.stringify(log.metadata || {}).toLowerCase().includes(searchTerm.toLowerCase());

    const matchesAction = actionFilter === "ALL" || log.action === actionFilter;

    return matchesSearch && matchesAction;
  });

  const getStatusChip = (status: string) => {
    const isSuccess = status.toUpperCase() === "SUCCESS";
    return (
      <Chip
        label={status}
        size="small"
        color={isSuccess ? "success" : "error"}
        variant="outlined"
        sx={{ fontWeight: 600, fontSize: "0.75rem", borderRadius: "6px" }}
      />
    );
  };

  const getActionChip = (action: string) => {
    let color: "primary" | "secondary" | "warning" | "default" = "default";
    if (action.includes("REGISTER")) color = "primary";
    else if (action.includes("LOGIN")) color = "success" as any;
    else if (action.includes("FAILED")) color = "warning";
    
    return (
      <Chip
        label={action}
        size="small"
        color={color}
        sx={{ fontWeight: 600, fontSize: "0.75rem", borderRadius: "6px" }}
      />
    );
  };

  // Metric Cards configuration
  const metrics = [
    {
      title: "Projects",
      value: "1",
      sub: "Registered Projects",
      icon: <ProjectIcon sx={{ fontSize: 40, color: "#1976d2" }} />,
    },
    {
      title: "Connections",
      value: "2",
      sub: "Active Databases",
      icon: <ConnectionIcon sx={{ fontSize: 40, color: "#2e7d32" }} />,
    },
    {
      title: "Platform Health",
      value: "Healthy",
      sub: "All Services Running",
      icon: <ClockIcon sx={{ fontSize: 40, color: "#9c27b0" }} />,
    },
  ];

  return (
    <Box>
      {/* Header and Breadcrumbs */}
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" sx={{ fontWeight: 800, mb: 1 }}>
          System Dashboard
        </Typography>
        <Typography variant="body1" color="text.secondary">
          Data QA Automation Platform Operations Center
        </Typography>
      </Box>

      {/* KPI Cards Grid */}
      <Grid container spacing={3} sx={{ mb: 5 }}>
        {metrics.map((metric) => (
          <Grid item xs={12} sm={6} md={3} key={metric.title}>
          <Card
            sx={{
              position: "relative",
              overflow: "hidden",
              borderRadius: 3,
              transition: "0.3s",
              "&:hover": {
                transform: "translateY(-5px)",
                boxShadow: 6,
              },
            }}
          >
              <CardContent sx={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <Box>
                  <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 600, mb: 1 }}>
                    {metric.title}
                  </Typography>
                  <Typography variant="h4" sx={{ fontWeight: 800, mb: 0.5 }}>
                    {metric.value}
                  </Typography>
                  <Typography variant="body2" color="primary.light" sx={{ fontWeight: 500 }}>
                    {metric.sub}
                  </Typography>
                </Box>
                <Box sx={{ opacity: 0.8 }}>{metric.icon}</Box>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      <Card sx={{ mb: 4 }}>
        <CardContent>
          <Typography
            variant="h6"
            sx={{ fontWeight: 700, mb: 3 }}
          >
            Quick Actions
          </Typography>

          <Grid container spacing={2}>
            <Grid item>
              <Chip
                label="Create Project"
                color="primary"
                clickable
              />
            </Grid>

            <Grid item>
              <Chip
                label="Add Connection"
                color="success"
                clickable
              />
            </Grid>

            <Grid item>
              <Chip
                label="Run QA Test"
                color="warning"
                clickable
              />
            </Grid>

            <Grid item>
              <Chip
                label="Generate Report"
                color="secondary"
                clickable
              />
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      <Card sx={{ mb: 4 }}>
        <CardContent>
          <Typography
            variant="h6"
            sx={{
              fontWeight: 700,
              mb: 2,
            }}
          >
            Platform Health
          </Typography>

          <Grid container spacing={2}>
            <Grid item xs={12} sm={6} md={3}>
              <Chip
                color="success"
                label="🟢 Backend API Running"
                sx={{ width: "100%" }}
              />
            </Grid>

            <Grid item xs={12} sm={6} md={3}>
              <Chip
                color="success"
                label="🟢 PostgreSQL Connected"
                sx={{ width: "100%" }}
              />
            </Grid>

            <Grid item xs={12} sm={6} md={3}>
              <Chip
                color="success"
                label="🟢 MySQL Connected"
                sx={{ width: "100%" }}
              />
            </Grid>

            <Grid item xs={12} sm={6} md={3}>
              <Chip
                color="success"
                label="🟢 Authentication Healthy"
                sx={{ width: "100%" }}
              />
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      {/* Audit Logs Table Section */}
      <Card sx={{ border: "1px solid rgba(255,255,255,0.05)" }}>
        <Box sx={{ p: 3, borderBottom: "1px solid rgba(156, 163, 175, 0.15)", display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "center", gap: 2 }}>
          <Box>
            <Typography variant="h6" sx={{ fontWeight: 800 }}>
              Recent Platform Activity (Audit Trail)
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Real-time records of security, connection, and test execution actions
            </Typography>
          </Box>
          
          {/* Table Filters */}
          <Box sx={{ display: "flex", gap: 2, width: { xs: "100%", md: "auto" } }}>
            <TextField
              size="small"
              placeholder="Search audit trail..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              sx={{ minWidth: 200, flexGrow: 1 }}
            />
            <FormControl size="small" sx={{ minWidth: 150 }}>
              <InputLabel>Action type</InputLabel>
              <Select
                value={actionFilter}
                label="Action type"
                onChange={(e) => setActionFilter(e.target.value)}
              >
                <MenuItem value="ALL">All Actions</MenuItem>
                <MenuItem value="USER_REGISTER">Register</MenuItem>
                <MenuItem value="USER_LOGIN">Login</MenuItem>
                <MenuItem value="USER_LOGOUT">Logout</MenuItem>
                <MenuItem value="LOGIN_FAILED">Login Failed</MenuItem>
              </Select>
            </FormControl>
          </Box>
        </Box>

        <TableContainer component={Paper} sx={{ boxShadow: "none", bgcolor: "transparent" }}>
          <Table>
            <TableHead sx={{ bgcolor: "rgba(255, 255, 255, 0.02)" }}>
              <TableRow>
                <TableCell sx={{ fontWeight: 600 }}>Timestamp</TableCell>
                <TableCell sx={{ fontWeight: 600 }}>User Email</TableCell>
                <TableCell sx={{ fontWeight: 600 }}>Action</TableCell>
                <TableCell sx={{ fontWeight: 600 }}>Status</TableCell>
                <TableCell sx={{ fontWeight: 600 }}>Action Metadata</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {loading ? (
                // Skeleton Loader rows during fetch
                Array.from({ length: 5 }).map((_, index) => (
                  <TableRow key={index}>
                    <TableCell><Skeleton width={140} /></TableCell>
                    <TableCell><Skeleton width={180} /></TableCell>
                    <TableCell><Skeleton width={120} /></TableCell>
                    <TableCell><Skeleton width={80} /></TableCell>
                    <TableCell><Skeleton width={200} /></TableCell>
                  </TableRow>
                ))
              ) : error ? (
                <TableRow>
                  <TableCell colSpan={5} align="center" sx={{ py: 4 }}>
                    <Box sx={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 1 }}>
                      <WarningIcon color="error" />
                      <Typography color="error" variant="body2">{error}</Typography>
                    </Box>
                  </TableCell>
                </TableRow>
              ) : filteredLogs.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} align="center" sx={{ py: 4 }}>
                    <Typography color="text.secondary" variant="body2">
                      No audit actions found matching your criteria.
                    </Typography>
                  </TableCell>
                </TableRow>
              ) : (
                filteredLogs.map((log) => (
                  <TableRow key={log.id} sx={{ "&:hover": { bgcolor: "rgba(255, 255, 255, 0.01)" } }}>
                    <TableCell sx={{ color: "text.secondary" }}>
                      {new Date(log.timestamp).toLocaleString()}
                    </TableCell>
                    <TableCell sx={{ fontWeight: 500 }}>
                      {log.user_email || "Anonymous"}
                    </TableCell>
                    <TableCell>{getActionChip(log.action)}</TableCell>
                    <TableCell>{getStatusChip(log.status)}</TableCell>
                    <TableCell sx={{ fontSize: "0.8rem", color: "text.secondary", fontFamily: "monospace" }}>
                      {JSON.stringify(log.metadata || {})}
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </TableContainer>
      </Card>
    </Box>
  );
};

export default DashboardPage;
