import { Stack, Typography, Box } from "@mui/material";
import AssessmentRoundedIcon from "@mui/icons-material/AssessmentRounded";

interface Props {
  lastUpdated?: string | null;
}

const DashboardHeader = ({ lastUpdated }: Props) => {
  const displayTime = lastUpdated || new Date().toLocaleTimeString();

  return (
    <Stack
      direction="row"
      spacing={2.5}
      alignItems="center"
    >
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          width: 56,
          height: 56,
          borderRadius: "14px",
          bgcolor: "primary.main",
          boxShadow: (theme) =>
            theme.palette.mode === "dark"
              ? "0 0 20px rgba(79, 140, 255, 0.3)"
              : "0 0 20px rgba(25, 118, 210, 0.2)",
          color: "white",
        }}
      >
        <AssessmentRoundedIcon
          sx={{
            fontSize: 32,
          }}
        />
      </Box>

      <Stack spacing={0.5}>
        <Typography
          variant="h4"
          fontWeight={800}
          sx={{
            letterSpacing: "-0.5px",
            fontFamily: "'Outfit', 'Inter', sans-serif",
          }}
        >
          Reports Dashboard
        </Typography>

        <Stack
          direction={{ xs: "column", sm: "row" }}
          spacing={{ xs: 0.5, sm: 2 }}
          alignItems={{ xs: "flex-start", sm: "center" }}
        >
          <Typography
            variant="body2"
            color="text.secondary"
            fontWeight={500}
          >
            Real-Time Quality Metrics
          </Typography>

          <Typography
            variant="caption"
            color="text.secondary"
            sx={{
              display: "inline-flex",
              alignItems: "center",
              bgcolor: (theme) =>
                theme.palette.mode === "dark" ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.03)",
              px: 1.5,
              py: 0.5,
              borderRadius: "6px",
              fontWeight: 600,
            }}
          >
            Refreshed: {displayTime}
          </Typography>
        </Stack>
      </Stack>
    </Stack>
  );
};

export default DashboardHeader;