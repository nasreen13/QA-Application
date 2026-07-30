import Grid from "@mui/material/Grid";

import AnalyticsRoundedIcon from "@mui/icons-material/AnalyticsRounded";
import CheckCircleRoundedIcon from "@mui/icons-material/CheckCircleRounded";
import CancelRoundedIcon from "@mui/icons-material/CancelRounded";
import TrendingUpRoundedIcon from "@mui/icons-material/TrendingUpRounded";
import TodayRoundedIcon from "@mui/icons-material/TodayRounded";
import StorageRoundedIcon from "@mui/icons-material/StorageRounded";

import StatCard from "./StatCard";

import type { DashboardReport } from "../types";

interface Props {
  data: DashboardReport;
}

const KPISection = ({ data }: Props) => {
  return (
    <Grid
      container
      spacing={3}
    >
      <Grid
        item
        xs={12}
        sm={6}
        md={4}
        lg={4}
        xl={2}
      >
        <StatCard
          title="Total Runs"
          value={data.total_runs}
          icon={<AnalyticsRoundedIcon fontSize="inherit" />}
          color="#4F8CFF"
        />
      </Grid>

      <Grid
        item
        xs={12}
        sm={6}
        md={4}
        lg={4}
        xl={2}
      >
        <StatCard
          title="Passed Runs"
          value={data.passed_runs}
          icon={<CheckCircleRoundedIcon fontSize="inherit" />}
          color="#4CAF50"
        />
      </Grid>

      <Grid
        item
        xs={12}
        sm={6}
        md={4}
        lg={4}
        xl={2}
      >
        <StatCard
          title="Failed Runs"
          value={data.failed_runs}
          icon={<CancelRoundedIcon fontSize="inherit" />}
          color="#EF5350"
        />
      </Grid>

      <Grid
        item
        xs={12}
        sm={6}
        md={4}
        lg={4}
        xl={2}
      >
        <StatCard
          title="Success Rate"
          value={`${data.success_rate}%`}
          icon={<TrendingUpRoundedIcon fontSize="inherit" />}
          color="#BB86FC"
        />
      </Grid>

      <Grid
        item
        xs={12}
        sm={6}
        md={4}
        lg={4}
        xl={2}
      >
        <StatCard
          title="Today's Runs"
          value={data.today_runs}
          icon={<TodayRoundedIcon fontSize="inherit" />}
          color="#FFB74D"
        />
      </Grid>

      <Grid
        item
        xs={12}
        sm={6}
        md={4}
        lg={4}
        xl={2}
      >
        <StatCard
          title="Tables Tested"
          value={data.total_tables}
          icon={<StorageRoundedIcon fontSize="inherit" />}
          color="#29B6F6"
        />
      </Grid>
    </Grid>
  );
};

export default KPISection;