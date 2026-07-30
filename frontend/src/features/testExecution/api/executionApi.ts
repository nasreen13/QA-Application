import axios from "axios";

import type {
  ExecutionSummary,
  ExecutionDetails,
} from "../types";

const API = axios.create({
  baseURL: "http://localhost:8000/api/v1",
});

/**
 * Get all execution history
 */
export const getExecutionHistory = async (): Promise<
  ExecutionSummary[]
> => {
  const response = await API.get("/executions");

  return response.data;
};

/**
 * Get execution details
 */
export const getExecutionDetails = async (
  runId: string
): Promise<ExecutionDetails> => {
  const response = await API.get(
    `/executions/${runId}`
  );

  return response.data;
};