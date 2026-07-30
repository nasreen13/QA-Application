import React from "react";

import {
  Box,
  Button,
  Paper,
  TextField,
  Typography,
} from "@mui/material";

import PlayArrowIcon from "@mui/icons-material/PlayArrow";
import ClearIcon from "@mui/icons-material/Clear";

interface SqlQueryPanelProps {
  sqlQuery: string;

  onQueryChange: (
    value: string
  ) => void;

  onExecute: () => void;
}

const SqlQueryPanel: React.FC<
  SqlQueryPanelProps
> = ({
  sqlQuery,
  onQueryChange,
  onExecute,
}) => {
  const handleClear = () => {
    onQueryChange("");
  };

  return (
    <Paper
      elevation={3}
      sx={{
        p: 3,
        borderRadius: 3,
      }}
    >
      <Typography
        variant="h6"
        fontWeight={700}
        mb={2}
      >
        SQL Query Editor
      </Typography>

      <Typography
        variant="body2"
        color="text.secondary"
        mb={2}
      >
        Write a SQL query to execute against
        the selected database connection.
      </Typography>

      <TextField
        fullWidth
        multiline
        minRows={14}
        maxRows={20}
        value={sqlQuery}
        onChange={(e) =>
          onQueryChange(e.target.value)
        }
        placeholder={`SELECT *
FROM Employee_Source
WHERE Department = 'IT';`}
        sx={{
          "& .MuiOutlinedInput-root": {
            fontFamily:
              "Consolas, Courier New, monospace",
            fontSize: 15,
          },
        }}
      />

      <Box
        display="flex"
        justifyContent="flex-end"
        gap={2}
        mt={3}
      >
        <Button
          variant="outlined"
          color="inherit"
          startIcon={<ClearIcon />}
          onClick={handleClear}
        >
          Clear
        </Button>

        <Button
          variant="contained"
          startIcon={<PlayArrowIcon />}
          onClick={onExecute}
        >
          Execute Query
        </Button>
      </Box>
    </Paper>
  );
};

export default SqlQueryPanel;