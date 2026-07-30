import {
  Button,
  Stack,
  keyframes,
} from "@mui/material";

import RefreshRoundedIcon from "@mui/icons-material/RefreshRounded";
import PictureAsPdfRoundedIcon from "@mui/icons-material/PictureAsPdfRounded";
import TableViewRoundedIcon from "@mui/icons-material/TableViewRounded";
import DownloadRoundedIcon from "@mui/icons-material/DownloadRounded";
import LanguageRoundedIcon from "@mui/icons-material/LanguageRounded";
import type { DashboardReport } from "../types";

const spin = keyframes`
  from {
    transform: rotate(0deg);
  }
  to {
    transform: rotate(360deg);
  }
`;

interface Props {
  onRefresh: () => void;
  isFetching?: boolean;
  data?: DashboardReport;
}

const ExportButtons = ({ onRefresh, isFetching = false, data }: Props) => {
  const handleExportCSV = () => {
    if (!data || !data.recent_executions || data.recent_executions.length === 0) return;
    const headers = ["Run ID", "Source Table", "Target Table", "Status", "Executed At"];
    const rows = data.recent_executions.map((run) => [
      run.run_id,
      run.source_table,
      run.target_table,
      run.status,
      run.executed_at,
    ]);
    const csvContent =
      "data:text/csv;charset=utf-8," +
      [headers.join(","), ...rows.map((row) => row.map((val) => `"${val}"`).join(","))].join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `QA_Executions_Export_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleExportExcel = () => {
    if (!data || !data.recent_executions || data.recent_executions.length === 0) return;
    const headers = ["Run ID", "Source Table", "Target Table", "Status", "Executed At"];
    const rows = data.recent_executions.map((run) => [
      run.run_id,
      run.source_table,
      run.target_table,
      run.status,
      run.executed_at,
    ]);
    // Excel can parse tab-delimited files when saved with .xls extension
    const tsvContent =
      "data:text/tab-separated-values;charset=utf-8," +
      [headers.join("\t"), ...rows.map((row) => row.join("\t"))].join("\n");
    const encodedUri = encodeURI(tsvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `QA_Executions_Export_${new Date().toISOString().slice(0, 10)}.xls`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handlePDFPrint = () => {
    window.print();
  };

  const handleExportHTML = () => {
    if (!data) return;

    const html = `
    <html>
    <head>
        <title>QA Report</title>

        <style>
        body{
            font-family:Arial;
            padding:30px;
        }

        table{
            width:100%;
            border-collapse:collapse;
        }

        th,td{
            border:1px solid #ccc;
            padding:10px;
        }

        th{
            background:#1976d2;
            color:white;
        }

        h1{
            color:#1976d2;
        }
        </style>

    </head>

    <body>

    <h1>Data QA Platform</h1>

    <h2>QA Execution Report</h2>

    <p><b>Total Runs :</b> ${data.total_runs}</p>
    <p><b>Passed :</b> ${data.passed_runs}</p>
    <p><b>Failed :</b> ${data.failed_runs}</p>
    <p><b>Success Rate :</b> ${data.success_rate}%</p>

    <br>

    <table>

    <tr>

    <th>Run ID</th>
    <th>Source</th>
    <th>Target</th>
    <th>Status</th>
    <th>Executed At</th>

    </tr>

    ${data.recent_executions
      .map(
        (run) => `
        <tr>

        <td>${run.run_id}</td>
        <td>${run.source_table}</td>
        <td>${run.target_table}</td>
        <td>${run.status}</td>
        <td>${run.executed_at}</td>

        </tr>
        `
      )
      .join("")}

    </table>

    </body>

    </html>
    `;

    const blob = new Blob([html], { type: "text/html" });

    const url = URL.createObjectURL(blob);

    const a = document.createElement("a");

    a.href = url;

    a.download = "QA_Report.html";

    a.click();

    URL.revokeObjectURL(url);
  };

  const hasData = data && data.recent_executions && data.recent_executions.length > 0;

  return (
    <Stack
      direction={{
        xs: "column",
        sm: "row",
      }}
      spacing={2}
      sx={{
        width: {
          xs: "100%",
          lg: "auto",
        },
        "@media print": {
          display: "none",
        },
      }}
    >
      <Button
        fullWidth
        variant="outlined"
        startIcon={
          <RefreshRoundedIcon
            sx={{
              animation: isFetching ? `${spin} 1s linear infinite` : "none",
            }}
          />
        }
        onClick={onRefresh}
        disabled={isFetching}
      >
        {isFetching ? "Refreshing..." : "Refresh"}
      </Button>

      <Button
        fullWidth
        variant="contained"
        sx={{
          bgcolor: (theme) => (theme.palette.mode === "dark" ? "error.dark" : "error.main"),
          "&:hover": {
            bgcolor: (theme) => (theme.palette.mode === "dark" ? "error.main" : "error.light"),
          },
        }}
        startIcon={<PictureAsPdfRoundedIcon />}
        onClick={handlePDFPrint}
      >
        PDF
      </Button>

      <Button
        fullWidth
        variant="contained"
        sx={{
          bgcolor: (theme) => (theme.palette.mode === "dark" ? "success.dark" : "success.main"),
          "&:hover": {
            bgcolor: (theme) => (theme.palette.mode === "dark" ? "success.main" : "success.light"),
          },
        }}
        startIcon={<TableViewRoundedIcon />}
        disabled={!hasData}
        onClick={handleExportExcel}
      >
        Excel
      </Button>

      <Button
        fullWidth
        variant="contained"
        sx={{
          bgcolor: (theme) => (theme.palette.mode === "dark" ? "primary.dark" : "primary.main"),
          "&:hover": {
            bgcolor: (theme) => (theme.palette.mode === "dark" ? "primary.main" : "primary.light"),
          },
        }}
        startIcon={<DownloadRoundedIcon />}
        disabled={!hasData}
        onClick={handleExportCSV}
      >
        CSV
      </Button>

      <Button
        fullWidth
        variant="contained"
        color="secondary"
        startIcon={<LanguageRoundedIcon />}
        disabled={!hasData}
        onClick={handleExportHTML}
      >
        HTML
      </Button>
    </Stack>
  );
};

export default ExportButtons;