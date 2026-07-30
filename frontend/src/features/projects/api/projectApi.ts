import api from "../../../services/api";
import type {
  Project,
  CreateProjectRequest,
  UpdateProjectRequest,
} from "../types/project";

// Get all projects
export const getProjects = async (): Promise<Project[]> => {
  const response = await api.get("/api/v1/projects");
  return response.data;
};

// Get one project
export const getProject = async (id: string): Promise<Project> => {
  const response = await api.get(`/api/v1/projects/${id}`);
  return response.data;
};

// Create project
export const createProject = async (
  data: CreateProjectRequest
): Promise<Project> => {
  const response = await api.post("/api/v1/projects", data);
  return response.data;
};

// Update project
export const updateProject = async (
  id: string,
  data: UpdateProjectRequest
): Promise<Project> => {
  const response = await api.put(`/api/v1/projects/${id}`, data);
  return response.data;
};

// Delete project
export const deleteProject = async (id: string): Promise<void> => {
  await api.delete(`/api/v1/projects/${id}`);
};