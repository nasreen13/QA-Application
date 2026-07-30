import axios from "axios";

import type { DashboardReport } from "../types";

const API = axios.create({
  baseURL: "http://localhost:8000/api/v1",
});

export const getDashboardReport =
  async (): Promise<DashboardReport> => {
    const response = await API.get(
      "/reports/dashboard"
    );

    return response.data;
  };