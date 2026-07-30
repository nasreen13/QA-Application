import {
  Card,
  CardContent,
  Typography,
  Stack,
  Divider,
  useTheme,
} from "@mui/material";

import ShowChartRoundedIcon from "@mui/icons-material/ShowChartRounded";

import {
  ResponsiveContainer,
  AreaChart,
  Area,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
} from "recharts";

import type { TrendChartItem } from "../types";

interface Props {
  data: TrendChartItem[];
}

const TrendChart = ({ data }: Props) => {
  const theme = useTheme();

  return (
    <Card
      elevation={0}
      sx={{
        borderRadius: 4,
        border: "1px solid",
        borderColor: "divider",
        background: (theme) =>
          theme.palette.mode === "dark"
            ? "linear-gradient(145deg, rgba(30, 30, 30, 0.6) 0%, rgba(20, 20, 20, 0.6) 100%)"
            : "linear-gradient(145deg, rgba(255, 255, 255, 0.8) 0%, rgba(245, 247, 250, 0.8) 100%)",
      }}
    >
      <CardContent sx={{ p: 3 }}>
        <Stack
          direction="row"
          spacing={1.5}
          alignItems="center"
          mb={2}
        >
          <ShowChartRoundedIcon
            color="primary"
            fontSize="medium"
          />

          <Typography
            variant="h6"
            fontWeight={700}
          >
            Execution Trend
          </Typography>
        </Stack>

        <Divider sx={{ mb: 3 }} />

        <ResponsiveContainer
          width="100%"
          height={320}
        >
          <AreaChart
            data={data}
            margin={{
              top: 10,
              right: 15,
              left: -15,
              bottom: 0,
            }}
          >
            <defs>
              <linearGradient
                id="trendColor"
                x1="0"
                y1="0"
                x2="0"
                y2="1"
              >
                <stop
                  offset="5%"
                  stopColor={theme.palette.primary.main}
                  stopOpacity={0.4}
                />
                <stop
                  offset="95%"
                  stopColor={theme.palette.primary.main}
                  stopOpacity={0.0}
                />
              </linearGradient>
            </defs>

            <CartesianGrid
              strokeDasharray="4 4"
              stroke={theme.palette.divider}
              vertical={false}
            />

            <XAxis
              dataKey="date"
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
              contentStyle={{
                borderRadius: 12,
                border: `1px solid ${theme.palette.divider}`,
                background: theme.palette.background.paper,
                color: theme.palette.text.primary,
                boxShadow: "0 8px 16px rgba(0,0,0,0.15)",
              }}
            />

            <Area
              type="monotone"
              dataKey="runs"
              stroke={theme.palette.primary.main}
              strokeWidth={3}
              fillOpacity={1}
              fill="url(#trendColor)"
              dot={{
                r: 4,
                stroke: theme.palette.primary.main,
                strokeWidth: 2,
                fill: theme.palette.background.paper,
              }}
              activeDot={{
                r: 7,
                stroke: theme.palette.primary.main,
                strokeWidth: 2,
                fill: theme.palette.primary.light,
              }}
            />
          </AreaChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
};

export default TrendChart;