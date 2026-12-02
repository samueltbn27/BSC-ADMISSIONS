import pg from 'pg';
import { env } from '../config/env.js';
import fs from 'node:fs';

const { Pool } = pg;
const ssl = env.PGSSL_CA_FILE ? {ca:fs.readFileSync(env.PGSSL_CA_FILE,'utf8'),rejectUnauthorized:true} : undefined;

export const runtimePool = new Pool({
  ssl,
  host: env.PGHOST,
  port: env.PGPORT,
  database: env.PGDATABASE,
  user: env.PGUSER_RUNTIME,
  password: env.PGPASSWORD_RUNTIME,
  max: 10,
  idleTimeoutMillis: 30_000,
  connectionTimeoutMillis: 5_000,
});

export const authPool = new Pool({
  ssl,
  host: env.PGHOST,
  port: env.PGPORT,
  database: env.PGDATABASE,
  user: env.PGUSER_AUTH,
  password: env.PGPASSWORD_AUTH,
  max: 5,
  idleTimeoutMillis: 30_000,
  connectionTimeoutMillis: 5_000,
});
