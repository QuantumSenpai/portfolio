import { Pool } from "pg";

let connection: Pool | undefined;

export function cmsDatabaseIdentity() {
  const value = process.env.PORTFOLIO_DATABASE_URL;
  if (!value) return undefined;
  const url = new URL(value);
  return `${url.host}${url.pathname}`;
}

export function cmsDatabase() {
  const url = process.env.PORTFOLIO_DATABASE_URL;
  if (!url) return undefined;
  connection ??= new Pool({ connectionString: url, max: 10, connectionTimeoutMillis: 4000, idleTimeoutMillis: 10000 });
  return connection;
}
