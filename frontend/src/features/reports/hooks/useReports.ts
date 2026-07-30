import { useQuery } from "@tanstack/react-query";

import { getDashboardReport } from "../api/reportsApi";

export const useDashboardReport = () => {
  return useQuery({
    queryKey: ["dashboard-report"],
    queryFn: getDashboardReport,
  });
};