import api from "../../../services/api";

import type {
  Connection,
  CreateConnectionRequest,
  UpdateConnectionRequest,
  TestConnectionRequest,
  TestConnectionResponse,
} from "../types/connection";

/* -----------------------------------------
   Get All Connections
------------------------------------------ */

export const getConnections = async (): Promise<Connection[]> => {
  const response = await api.get("/api/v1/connections");
  return response.data;
};

/* -----------------------------------------
   Get Connections By Project
------------------------------------------ */

export const getConnectionsByProject = async (
  projectId: string
): Promise<Connection[]> => {
  const response = await api.get(
    `/api/v1/connections/project/${projectId}`
  );

  return response.data;
};

/* -----------------------------------------
   Get Connection By Id
------------------------------------------ */

export const getConnection = async (
  id: string
): Promise<Connection> => {
  const response = await api.get(
    `/api/v1/connections/${id}`
  );

  return response.data;
};

/* -----------------------------------------
   Create Connection
------------------------------------------ */

export const createConnection = async (
  data: CreateConnectionRequest
): Promise<Connection> => {
  const response = await api.post(
    "/api/v1/connections",
    data
  );

  return response.data;
};

/* -----------------------------------------
   Update Connection
------------------------------------------ */

export const updateConnection = async (
  id: string,
  data: UpdateConnectionRequest
): Promise<Connection> => {
  const response = await api.put(
    `/api/v1/connections/${id}`,
    data
  );

  return response.data;
};

/* -----------------------------------------
   Delete Connection
------------------------------------------ */

export const deleteConnection = async (
  id: string
): Promise<void> => {
  await api.delete(
    `/api/v1/connections/${id}`
  );
};

/* -----------------------------------------
   Test Connection
------------------------------------------ */

export const testConnection = async (
  data: TestConnectionRequest
): Promise<TestConnectionResponse> => {
  const response = await api.post(
    "/api/v1/connections/test",
    data
  );

  return response.data;
};