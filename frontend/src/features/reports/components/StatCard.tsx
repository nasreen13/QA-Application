import {
  Card,
  CardContent,
  Stack,
  Typography,
  Box,
} from "@mui/material";

import type { ReactNode } from "react";

interface StatCardProps {
  title: string;
  value: string | number;
  icon?: ReactNode;
  color?: string;
}

const StatCard = ({
  title,
  value,
  icon,
  color = "#4F8CFF",
}: StatCardProps) => {
  return (
    <Card
      elevation={0}
      sx={{
        height: "100%",
        borderRadius: 4,
        position: "relative",
        overflow: "hidden",
        border: "1px solid",
        borderColor: "divider",
        background: (theme) =>
          theme.palette.mode === "dark"
            ? "linear-gradient(145deg, rgba(30, 30, 30, 0.9) 0%, rgba(20, 20, 20, 0.9) 100%)"
            : "linear-gradient(145deg, rgba(255, 255, 255, 0.9) 0%, rgba(245, 247, 250, 0.9) 100%)",
        transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
        "&:hover": {
          transform: "translateY(-6px)",
          boxShadow: (theme) =>
            theme.palette.mode === "dark"
              ? `0 12px 24px -10px rgba(0, 0, 0, 0.6), 0 0 16px -4px ${color}`
              : `0 12px 20px -10px rgba(0, 0, 0, 0.15), 0 0 12px -4px ${color}`,
          borderColor: color,
        },
      }}
    >
      {/* Decorative vertical color accent bar */}
      <Box
        sx={{
          position: "absolute",
          top: 0,
          left: 0,
          width: 5,
          height: "100%",
          bgcolor: color,
        }}
      />

      {/* Subtle corner light reflection */}
      <Box
        sx={{
          position: "absolute",
          top: -20,
          right: -20,
          width: 80,
          height: 80,
          borderRadius: "50%",
          background: `radial-gradient(circle, ${color} 0%, transparent 70%)`,
          opacity: 0.15,
          pointerEvents: "none",
        }}
      />

      <CardContent
        sx={{
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          minHeight: 140,
          p: "20px !important",
        }}
      >
        <Stack
          direction="row"
          justifyContent="space-between"
          alignItems="center"
        >
          <Typography
            variant="subtitle2"
            color="text.secondary"
            fontWeight={600}
            sx={{ letterSpacing: "0.5px", textTransform: "uppercase", fontSize: "0.75rem" }}
          >
            {title}
          </Typography>

          <Box
            sx={{
              color,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              width: 40,
              height: 40,
              borderRadius: "10px",
              bgcolor: (theme) =>
                theme.palette.mode === "dark"
                  ? "rgba(255, 255, 255, 0.03)"
                  : "rgba(0, 0, 0, 0.02)",
              fontSize: 24,
            }}
          >
            {icon}
          </Box>
        </Stack>

        <Typography
          variant="h4"
          fontWeight={800}
          sx={{
            mt: 2,
            fontFamily: "'Outfit', 'Inter', sans-serif",
            letterSpacing: "-0.5px",
          }}
        >
          {value}
        </Typography>
      </CardContent>
    </Card>
  );
};

export default StatCard;