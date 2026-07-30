export interface DatabaseDefault {
  port: number;
}

export const DATABASE_DEFAULTS: Record<string, DatabaseDefault> = {
  PostgreSQL: {
    port: 5432,
  },
  MySQL: {
    port: 3306,
  },
  "SQL Server": {
    port: 1433,
  },
  Oracle: {
    port: 1521,
  },
  Snowflake: {
    port: 443,
  },
};