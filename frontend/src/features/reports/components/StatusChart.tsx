import {
  Card,
  CardContent,
  Divider,
  Stack,
  Typography,
  Box,
  useTheme,
} from "@mui/material";

import BarChartRoundedIcon from "@mui/icons-material/BarChartRounded";

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Cell,
} from "recharts";

import type { StatusChartItem } from "../types";

interface Props {
  data: StatusChartItem[];
}


const StatusChart = ({ data }: Props) => {
  const theme = useTheme();

  if (!data || data.length === 0) {
    return (
      <Card
        elevation={0}
        sx={{
          borderRadius: 4,
          border: "1px solid",
          borderColor: "divider",
        }}
      >
        <CardContent>
          <Typography
            variant="h6"
            fontWeight={700}
          >
            Execution Status
          </Typography>

          <Divider sx={{ my: 2 }} />

          <Box
            display="flex"
            justifyContent="center"
            alignItems="center"
            height={350}
          >
            <Typography color="text.secondary">
              No execution data available.
            </Typography>
          </Box>
        </CardContent>
      </Card>
    );
  }

  // Helper to map status to theme palette colors
  const getStatusColor = (status: string) => {
    switch (status.toUpperCase()) {
      case "PASS":
        return theme.palette.success.main;
      case "FAIL":
        return theme.palette.error.main;
      case "PENDING":
      case "RUNNING":
        return theme.palette.info.main;
      default:
        return theme.palette.primary.main;
    }
  };

  return (
    <Card
      elevation={0}
      sx={{
        borderRadius: 4,
        overflow: "hidden",
        border: "1px solid",
        borderColor: "divider",
        background: (theme) =>
          theme.palette.mode === "dark"
            ? "linear-gradient(145deg, rgba(30, 30, 30, 0.6) 0%, rgba(20, 20, 20, 0.6) 100%)"
            : "linear-gradient(145deg, rgba(255, 255, 255, 0.8) 0%, rgba(245, 247, 250, 0.8) 100%)",
      }}
    >
      <CardContent
        sx={{
          p: 3,
        }}
      >
        <Stack
          direction="row"
          spacing={1.5}
          alignItems="center"
          mb={2}
        >
          <BarChartRoundedIcon
            color="primary"
            fontSize="medium"
          />

          <Typography
            variant="h6"
            fontWeight={700}
          >
            Execution Status
          </Typography>
        </Stack>

        <Divider sx={{ mb: 3 }} />

        <ResponsiveContainer
          width="100%"
          height={380}
        >
          <BarChart
            data={data}
            margin={{
              top: 20,
              right: 20,
              left: -10,
              bottom: 10,
            }}
          >
            <CartesianGrid
              strokeDasharray="4 4"
              stroke={theme.palette.divider}
              vertical={false}
            />

            <XAxis
              dataKey="name"
              tickLine={false}
              axisLine={{ stroke: theme.palette.divider }}
              tick={{
                fill: theme.palette.text.secondary,
                fontSize: 12,
                fontWeight: 500,
              }}
            />

            <YAxis
              allowDecimals={false}
              tickLine={false}
              axisLine={{ stroke: theme.palette.divider }}
              tick={{
                fill: theme.palette.text.secondary,
                fontSize: 12,
                fontWeight: 500,
              }}
            />

            <Tooltip
              cursor={{
                fill: theme.palette.mode === "dark" ? "rgba(255,255,255,0.03)" : "rgba(0,0,0,0.02)",
              }}
              contentStyle={{
                borderRadius: 12,
                border: `1px solid ${theme.palette.divider}`,
                background: theme.palette.background.paper,
                color: theme.palette.text.primary,
                boxShadow: "0 8px 16px rgba(0,0,0,0.15)",
              }}
            />

            <Bar
              dataKey="value"
              radius={[8, 8, 0, 0]}
              maxBarSize={60}
            >
              {data.map((item, index) => (
                <Cell
                  key={index}
                  fill={getStatusColor(item.name)}
                />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
};

export default StatusChart;