import { Box } from "@mui/material";
import type { ReactNode } from "react";

interface DashboardLayoutProps {
  children: ReactNode;
}

const DashboardLayout = ({ children }: DashboardLayoutProps) => {
  return (
    <Box
      sx={{
        width: "100%",
        minHeight: "100%",
        px: {
          xs: 2,
          sm: 3,
          md: 4,
          lg: 5,
        },
        py: 3,
      }}
    >
      <Box
        sx={{
          width: "100%",
          maxWidth: 1600,
          mx: "auto",
        }}
      >
        {children}
      </Box>
    </Box>
  );
};

export default DashboardLayout;