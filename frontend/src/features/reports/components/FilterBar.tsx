import {
  Card,
  CardContent,
  FormControl,
  Grid,
  InputAdornment,
  InputLabel,
  MenuItem,
  Select,
  Stack,
  TextField,
  Typography,
  Button,
  IconButton,
  Tooltip,
} from "@mui/material";

import SearchRoundedIcon from "@mui/icons-material/SearchRounded";
import FilterAltRoundedIcon from "@mui/icons-material/FilterAltRounded";
import CalendarMonthRoundedIcon from "@mui/icons-material/CalendarMonthRounded";
import ClearRoundedIcon from "@mui/icons-material/ClearRounded";

import type { DashboardFilter } from "../types";

interface Props {
  filters: DashboardFilter;
  onFilterChange: (filters: DashboardFilter) => void;
}

const FilterBar = ({ filters, onFilterChange }: Props) => {
  const handleStatusChange = (status: string) => {
    onFilterChange({ ...filters, status });
  };

  const handleSearchChange = (search: string) => {
    onFilterChange({ ...filters, search });
  };

  const handleDateChange = (date: string) => {
    onFilterChange({ ...filters, date });
  };

  const handleClear = () => {
    onFilterChange({
      status: "ALL",
      search: "",
      date: "",
    });
  };

  const isFiltered = filters.status !== "ALL" || filters.search !== "" || filters.date !== "";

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
          justifyContent="space-between"
          alignItems="center"
          mb={3}
        >
          <Stack
            direction="row"
            spacing={1.5}
            alignItems="center"
          >
            <FilterAltRoundedIcon color="primary" />

            <Typography
              variant="h6"
              fontWeight={700}
            >
              Filters
            </Typography>
          </Stack>

          {isFiltered && (
            <Button
              size="small"
              variant="outlined"
              color="primary"
              onClick={handleClear}
              startIcon={<ClearRoundedIcon />}
              sx={{ borderRadius: "8px" }}
            >
              Clear Filters
            </Button>
          )}
        </Stack>

        <Grid
          container
          spacing={3}
        >
          {/* STATUS */}
          <Grid
            item
            xs={12}
            sm={6}
            md={3}
          >
            <FormControl
              fullWidth
              size="medium"
            >
              <InputLabel>Status</InputLabel>

              <Select
                value={filters.status}
                label="Status"
                onChange={(e) => handleStatusChange(e.target.value as string)}
              >
                <MenuItem value="ALL">
                  All Statuses
                </MenuItem>

                <MenuItem value="PASS">
                  PASS
                </MenuItem>

                <MenuItem value="FAIL">
                  FAIL
                </MenuItem>
              </Select>
            </FormControl>
          </Grid>

          {/* SEARCH */}
          <Grid
            item
            xs={12}
            sm={6}
            md={5}
          >
            <TextField
              fullWidth
              size="medium"
              label="Search Table"
              placeholder="Search table name..."
              value={filters.search}
              onChange={(e) => handleSearchChange(e.target.value)}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchRoundedIcon />
                  </InputAdornment>
                ),
                endAdornment: filters.search && (
                  <InputAdornment position="end">
                    <Tooltip title="Clear search">
                      <IconButton
                        size="small"
                        onClick={() => handleSearchChange("")}
                        edge="end"
                      >
                        <ClearRoundedIcon fontSize="small" />
                      </IconButton>
                    </Tooltip>
                  </InputAdornment>
                ),
              }}
            />
          </Grid>

          {/* DATE */}
          <Grid
            item
            xs={12}
            sm={6}
            md={4}
          >
            <TextField
              fullWidth
              size="medium"
              type="date"
              label="Execution Date"
              value={filters.date}
              onChange={(e) => handleDateChange(e.target.value)}
              InputLabelProps={{
                shrink: true,
              }}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <CalendarMonthRoundedIcon />
                  </InputAdornment>
                ),
                endAdornment: filters.date && (
                  <InputAdornment position="end">
                    <Tooltip title="Clear date">
                      <IconButton
                        size="small"
                        onClick={() => handleDateChange("")}
                        edge="end"
                      >
                        <ClearRoundedIcon fontSize="small" />
                      </IconButton>
                    </Tooltip>
                  </InputAdornment>
                ),
              }}
            />
          </Grid>
        </Grid>
      </CardContent>
    </Card>
  );
};

export default FilterBar;