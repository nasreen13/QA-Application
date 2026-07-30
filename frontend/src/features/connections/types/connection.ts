export interface Connection {
  id: string;
  project_id: string;

  name: string;

  database_type: string;

  connection_role: string;

  host: string;

  port: number;

  database_name: string;

  username: string;

  status: string;

  created_at: string;

  updated_at: string;
}

export interface CreateConnectionRequest {
  project_id: string;

  name: string;

  database_type: string;

  connection_role: string;

  host: string;

  port: number;

  database_name: string;

  username: string;

  password: string;
}

export interface UpdateConnectionRequest {
  name?: string;

  database_type?: string;

  connection_role?: string;

  host?: string;

  port?: number;

  database_name?: string;

  username?: string;

  password?: string;

  status?: string;
}

export interface TestConnectionRequest {
  database_type: string;

  host: string;

  port: number;

  database_name: string;

  username: string;

  password: string;
}

export interface TestConnectionResponse {
  success: boolean;

  message: string;
}