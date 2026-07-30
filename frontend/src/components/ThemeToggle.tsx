import React from "react";

import IconButton from "@mui/material/IconButton";
import Tooltip from "@mui/material/Tooltip";

import LightModeIcon from "@mui/icons-material/LightMode";
import DarkModeIcon from "@mui/icons-material/DarkMode";
import { useThemeMode } from "../theme";

const ThemeToggle: React.FC = () => {
  const { mode, toggleTheme } = useThemeMode();

  console.log("Current theme:", mode);

  return (
    <Tooltip
      title={
        mode === "light"
          ? "Switch to Dark Mode"
          : "Switch to Light Mode"
      }
    >
      <IconButton
        color="inherit"
        onClick={toggleTheme}
      >
        {mode === "light" ? (
          <DarkModeIcon />
        ) : (
          <LightModeIcon />
        )}
      </IconButton>
    </Tooltip>
  );
};

export default ThemeToggle;