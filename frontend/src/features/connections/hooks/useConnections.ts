import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

import {
  getConnections,
  getConnectionsByProject,
  getConnection,
  createConnection,
  updateConnection,
  deleteConnection,
  testConnection,
} from "../api/connectionApi";

import type {
  CreateConnectionRequest,
  UpdateConnectionRequest,
  TestConnectionRequest,
} from "../types/connection";

const CONNECTION_QUERY_KEY = ["connections"];

/* -----------------------------------------
   Get All Connections
------------------------------------------ */

export const useConnections = () => {
  return useQuery({
    queryKey: CONNECTION_QUERY_KEY,
    queryFn: getConnections,
  });
};

/* -----------------------------------------
   Get Connections By Project
------------------------------------------ */

export const useProjectConnections = (
  projectId: string
) => {
  return useQuery({
    queryKey: [...CONNECTION_QUERY_KEY, projectId],
    queryFn: () => getConnectionsByProject(projectId),
    enabled: !!projectId,
  });
};

/* -----------------------------------------
   Get Single Connection
------------------------------------------ */

export const useConnection = (
  connectionId: string
) => {
  return useQuery({
    queryKey: [...CONNECTION_QUERY_KEY, connectionId],
    queryFn: () => getConnection(connectionId),
    enabled: !!connectionId,
  });
};

/* -----------------------------------------
   Create Connection
------------------------------------------ */

export const useCreateConnection = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (
      data: CreateConnectionRequest
    ) => createConnection(data),

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: CONNECTION_QUERY_KEY,
      });
    },
  });
};

/* -----------------------------------------
   Update Connection
------------------------------------------ */

export const useUpdateConnection = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      data,
    }: {
      id: string;
      data: UpdateConnectionRequest;
    }) => updateConnection(id, data),

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: CONNECTION_QUERY_KEY,
      });
    },
  });
};

/* -----------------------------------------
   Delete Connection
------------------------------------------ */

export const useDeleteConnection = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) =>
      deleteConnection(id),

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: CONNECTION_QUERY_KEY,
      });
    },
  });
};

/* -----------------------------------------
   Test Connection
------------------------------------------ */

export const useTestConnection = () => {
  return useMutation({
    mutationFn: (
      data: TestConnectionRequest
    ) => testConnection(data),
  });
};