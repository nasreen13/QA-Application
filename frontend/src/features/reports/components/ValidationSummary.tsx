import {
  Card,
  CardContent,
  Stack,
  Typography,
  Box,
  Divider,
  LinearProgress,
} from "@mui/material";

import RuleFolderRoundedIcon from "@mui/icons-material/RuleFolderRounded";
import RuleRoundedIcon from "@mui/icons-material/RuleRounded";
import type { ValidationSummaryItem } from "../types";

interface Props {
  data: ValidationSummaryItem[];
}

const ValidationSummary = ({ data }: Props) => {

  return (
    <Card
      elevation={0}
      sx={{
        borderRadius: 4,
        border: "1px solid",
        borderColor: "divider",
        height: "100%",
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
          <RuleFolderRoundedIcon
            color="primary"
            fontSize="medium"
          />

          <Typography
            variant="h6"
            fontWeight={700}
          >
            Validation Summary
          </Typography>
        </Stack>

        <Divider sx={{ mb: 2.5 }} />

        {data.length === 0 ? (
          <Box
            display="flex"
            flexDirection="column"
            justifyContent="center"
            alignItems="center"
            height={280}
            textAlign="center"
          >
            <RuleRoundedIcon
              sx={{ fontSize: 48, color: "text.secondary", mb: 1.5, opacity: 0.5 }}
            />
            <Typography variant="body1" fontWeight={600} color="text.secondary">
              No validation items
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ maxWidth: 220, mt: 0.5 }}>
              No rules have been executed or matched for this report.
            </Typography>
          </Box>
        ) : (
          <Stack spacing={3} sx={{ maxHeight: 380, overflowY: "auto", pr: 1 }}>
            {data.map((item) => {
              const total = item.passed + item.failed;
              const passRate = total > 0 ? Math.round((item.passed / total) * 100) : 0;

              return (
                <Box key={item.test_name}>
                  <Stack
                    direction="row"
                    justifyContent="space-between"
                    alignItems="center"
                    mb={0.75}
                  >
                    <Typography variant="body2" fontWeight={600} color="text.primary" noWrap sx={{ maxWidth: "60%" }}>
                      {item.test_name}
                    </Typography>

                    <Typography variant="caption" fontWeight={700} color={passRate >= 90 ? "success.main" : passRate >= 70 ? "warning.main" : "error.main"}>
                      {passRate}% Pass Rate
                    </Typography>
                  </Stack>

                  <LinearProgress
                    variant="determinate"
                    value={passRate}
                    color={passRate >= 90 ? "success" : passRate >= 70 ? "warning" : "error"}
                    sx={{
                      height: 8,
                      borderRadius: 4,
                      bgcolor: (theme) =>
                        theme.palette.mode === "dark" ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.05)",
                      "& .MuiLinearProgress-bar": {
                        borderRadius: 4,
                      },
                      mb: 0.75,
                    }}
                  />

                  <Stack
                    direction="row"
                    justifyContent="space-between"
                    alignItems="center"
                  >
                    <Typography variant="caption" color="text.secondary">
                      {item.passed} Passed
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      {item.failed} Failed
                    </Typography>
                  </Stack>
                </Box>
              );
            })}
          </Stack>
        )}
      </CardContent>
    </Card>
  );
};

export default ValidationSummary;