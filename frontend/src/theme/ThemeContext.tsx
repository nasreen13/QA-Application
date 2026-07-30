import React, {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  CssBaseline,
  ThemeProvider,
} from "@mui/material";

import lightTheme from "./lightTheme";
import darkTheme from "./darkTheme";

type ThemeMode = "light" | "dark";

interface ThemeContextType {
  mode: ThemeMode;
  toggleTheme: () => void;
}

const ThemeContext = createContext<ThemeContextType>({
  mode: "light",
  toggleTheme: () => {},
});

export const ThemeProviderContext: React.FC<{
  children: React.ReactNode;
}> = ({ children }) => {

  const [mode, setMode] = useState<ThemeMode>(() => {

    const savedTheme =
      localStorage.getItem("theme");

    return savedTheme === "dark"
      ? "dark"
      : "light";

  });

  useEffect(() => {

    localStorage.setItem(
      "theme",
      mode
    );

  }, [mode]);

  const toggleTheme = () => {

    setMode((previousMode) =>
      previousMode === "light"
        ? "dark"
        : "light"
    );

  };

  const theme = useMemo(
    () =>
      mode === "light"
        ? lightTheme
        : darkTheme,
    [mode]
  );

  return (

    <ThemeContext.Provider
      value={{
        mode,
        toggleTheme,
      }}
    >

      <ThemeProvider theme={theme}>

        <CssBaseline />

        {children}

      </ThemeProvider>

    </ThemeContext.Provider>

  );

};

export const useThemeMode = () => useContext(ThemeContext);