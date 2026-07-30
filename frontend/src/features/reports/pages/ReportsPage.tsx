import { useState, useMemo } from "react";
import {
  Box,
  CircularProgress,
  Grid,
  Stack,
  Typography,
  Button,
} from "@mui/material";

import DashboardLayout from "../components/DashboardLayout";
import DashboardHeader from "../components/DashboardHeader";
import ExportButtons from "../components/ExportButtons";
import FilterBar from "../components/FilterBar";
import KPISection from "../components/KPISection";

import StatusChart from "../components/StatusChart";
import RecentExecutions from "../components/RecentExecutions";
import ValidationSummary from "../components/ValidationSummary";
import TrendChart from "../components/TrendChart";

import { useDashboardReport } from "../hooks/useReports";
import type { DashboardFilter, DashboardReport } from "../types";

const ReportsPage = () => {
  const {
    data,
    isLoading,
    isError,
    refetch,
    isFetching,
    dataUpdatedAt,
  } = useDashboardReport();

  const [filters, setFilters] = useState<DashboardFilter>({
    status: "ALL",
    search: "",
    date: "",
  });

  const [selectedExecution, setSelectedExecution] = useState<any>(null);

  const lastUpdatedTime = useMemo(() => {
    if (!dataUpdatedAt) return null;
    return new Date(dataUpdatedAt).toLocaleTimeString();
  }, [dataUpdatedAt]);

  // Compute filtered report statistics client-side
  const filteredReportData = useMemo((): DashboardReport | null => {
    if (!data) return null;

    // 1. Filter executions list
    const executions = data.recent_executions.filter((run) => {
      // Status Match
      const matchesStatus =
        filters.status === "ALL" ||
        run.status.toUpperCase() === filters.status.toUpperCase();

      // Search Match
      const matchesSearch =
        filters.search.trim() === "" ||
        run.source_table.toLowerCase().includes(filters.search.toLowerCase()) ||
        run.target_table.toLowerCase().includes(filters.search.toLowerCase()) ||
        (run.run_id && run.run_id.toLowerCase().includes(filters.search.toLowerCase()));

      // Date Match
      let matchesDate = true;
      if (filters.date) {
        // API format: "DD-MM-YYYY HH:MM"
        // Input filter format: "YYYY-MM-DD"
        const parts = run.executed_at.split(" ");
        if (parts[0]) {
          const dateParts = parts[0].split("-");
          if (dateParts.length === 3) {
            const runDateStr = `${dateParts[2]}-${dateParts[1]}-${dateParts[0]}`;
            matchesDate = runDateStr === filters.date;
          }
        }
      }

      return matchesStatus && matchesSearch && matchesDate;
    });

    // 2. Filter validation rules
    const validation = data.validation_summary.filter((item) => {
      return (
        filters.search.trim() === "" ||
        item.test_name.toLowerCase().includes(filters.search.toLowerCase())
      );
    });

    // 3. Re-calculate metrics from filtered executions
    const totalRuns = executions.length;
    const passedRuns = executions.filter((e) => e.status.toUpperCase() === "PASS").length;
    const failedRuns = executions.filter((e) => e.status.toUpperCase() === "FAIL").length;
    const successRate = totalRuns > 0 ? Number(((passedRuns / totalRuns) * 100).toFixed(2)) : 0;

    // Today's runs
    const todayStr = new Date().toLocaleDateString("en-GB").replace(/\//g, "-"); // "DD-MM-YYYY"
    const todayRuns = executions.filter((e) => e.executed_at.startsWith(todayStr)).length;

    // Distinct tables tested
    const tablesSet = new Set<string>();
    executions.forEach((e) => {
      if (e.source_table) tablesSet.add(e.source_table);
      if (e.target_table) tablesSet.add(e.target_table);
    });
    const totalTables = tablesSet.size;

    // 4. Re-calculate Status Chart ratios
    const statusChart = [
      { name: "PASS", value: passedRuns },
      { name: "FAIL", value: failedRuns },
    ];

    // 5. Filter/re-calculate trend list matching selected dates
    const trendChart = data.trend_chart.filter((item) => {
      if (!filters.date) return true;
      const d = new Date(filters.date);
      const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
      const dayFormatted = `${String(d.getDate()).padStart(2, "0")}-${months[d.getMonth()]}`;
      return item.date === dayFormatted;
    });

    return {
      total_runs: totalRuns,
      passed_runs: passedRuns,
      failed_runs: failedRuns,
      success_rate: successRate,
      today_runs: todayRuns,
      total_tables: totalTables,
      status_chart: statusChart,
      recent_executions: executions,
      trend_chart: trendChart,
      validation_summary: validation,
    };
  }, [data, filters]);

  if (isLoading) {
    return (
      <Box
        sx={{
          height: "70vh",
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
        }}
      >
        <CircularProgress size={40} />
      </Box>
    );
  }

  if (isError || !data || !filteredReportData) {
    return (
      <Box
        sx={{
          height: "70vh",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          alignItems: "center",
          gap: 2,
        }}
      >
        <Typography color="error" variant="h6">
          Failed to load Reports Dashboard.
        </Typography>
        <Button variant="outlined" onClick={() => refetch()}>
          Retry Load
        </Button>
      </Box>
    );
  }

  return (
    <DashboardLayout>
      {/* Header Stack */}
      <Stack
        direction={{
          xs: "column",
          lg: "row",
        }}
        justifyContent="space-between"
        alignItems={{
          xs: "flex-start",
          lg: "center",
        }}
        spacing={3}
        mb={4}
      >
        <DashboardHeader lastUpdated={lastUpdatedTime} />

        <ExportButtons
          onRefresh={refetch}
          isFetching={isFetching}
          data={filteredReportData}
        />
      </Stack>

      {/* Filter panel */}
      <Box mb={4}>
        <FilterBar filters={filters} onFilterChange={setFilters} />
      </Box>

      {/* KPI summaries */}
      <Box mb={4}>
        <KPISection data={filteredReportData} />
      </Box>

      <Grid container spacing={3} mb={4}>
        {/* Status Distribution Chart */}
        <Grid item xs={12} md={5}>
          <StatusChart data={filteredReportData.status_chart} />
        </Grid>

        {/* Execution Trend Area Chart */}
        <Grid item xs={12} md={7}>
          <TrendChart data={filteredReportData.trend_chart} />
        </Grid>
      </Grid>

      {/* Recent Executions + Validation breakdown */}
      <Grid
        container
        spacing={3}
        mb={4}
      >
        <Grid
          item
          xs={12}
          lg={8}
        >
          <RecentExecutions
            data={filteredReportData.recent_executions}
          />
        </Grid>

        <Grid
          item
          xs={12}
          lg={4}
        >
          <ValidationSummary
            data={filteredReportData.validation_summary}
          />
        </Grid>
      </Grid>
    </DashboardLayout>
  );
};

export default ReportsPage;