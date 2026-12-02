import { app } from './app.js';
import { env } from './config/env.js';
import { runtimePool, authPool } from './db/pool.js';
import https from 'node:https';
import fs from 'node:fs';
import { loadKey } from './security/encryption.js';

async function main() {
  await runtimePool.query('SELECT 1');
  await authPool.query('SELECT 1');

  if (env.DOCUMENT_KEY_FILE) loadKey(env.DOCUMENT_KEY_FILE);
  const server = env.TLS_CERT_FILE && env.TLS_KEY_FILE
    ? https.createServer({cert:fs.readFileSync(env.TLS_CERT_FILE),key:fs.readFileSync(env.TLS_KEY_FILE),minVersion:'TLSv1.2'},app).listen(env.PORT,env.HOST)
    : app.listen(env.PORT,env.HOST);
  server.on('listening',()=>console.log(`BSC Admissions API berjalan di ${env.TLS_CERT_FILE?'https':'http'}://localhost:${env.PORT} (${env.NODE_ENV})`));

  const shutdown = (signal: string) => {
    console.log(`${signal} diterima, menutup server...`);
    server.close(() => {
      void runtimePool.end();
      void authPool.end();
      process.exit(0);
    });
  };

  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('SIGTERM', () => shutdown('SIGTERM'));
}

main().catch(() => {
  console.error('Gagal memulai server; periksa konfigurasi database/TLS/key secara privat.');
  process.exit(1);
});
