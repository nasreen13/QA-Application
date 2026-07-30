import { useQuery } from "@tanstack/react-query";

import {
  getExecutionHistory,
  getExecutionDetails,
} from "../api/executionApi";

/**
 * Get all execution history
 */
export const useExecutionHistory = () => {
  return useQuery({
    queryKey: ["execution-history"],
    queryFn: getExecutionHistory,
  });
};

/**
 * Get execution details
 */
export const useExecutionDetails = (
  runId: string,
  enabled: boolean = true
) => {
  return useQuery({
    queryKey: ["execution-details", runId],
    queryFn: () => getExecutionDetails(runId),
    enabled: enabled && !!runId,
  });
};