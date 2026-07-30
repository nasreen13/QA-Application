// ==========================================================
// Metadata Types
// ==========================================================

/**
 * Database Schema
 */
export interface SchemaInfo {
  name: string;
}

/**
 * Database Table
 */
export interface TableInfo {
  schema: string;

  name: string;

  table_type: string;
}

/**
 * Database Column
 */
export interface ColumnInfo {
  /**
   * Column name
   */
  name: string;

  /**
   * SQL data type
   */
  data_type: string;

  /**
   * Whether NULL values are allowed
   */
  nullable: boolean;

  /**
   * Character length
   */
  max_length?: number | null;

  /**
   * Numeric precision
   */
  precision?: number | null;

  /**
   * Numeric scale
   */
  scale?: number | null;

  /**
   * Default value
   */
  default_value?: string | null;

  /**
   * Primary Key
   */
  is_primary_key?: boolean;

  /**
   * Foreign Key
   */
  is_foreign_key?: boolean;

  /**
   * Unique Key
   */
  is_unique?: boolean;

  /**
   * Auto Increment / Identity
   */
  is_identity?: boolean;

  /**
   * Column description/comment
   */
  description?: string | null;
}

// ==========================================================
// Execute Query
// ==========================================================

/**
 * SQL Query Request
 */
export interface QueryRequest {
  /**
   * SQL query to execute
   */
  query: string;
}

/**
 * SQL Query Response
 */
export interface QueryResponse {
  /**
   * Column names returned by the query
   */
  columns: string[];

  /**
   * Query result rows
   */
  rows: any[][];
}