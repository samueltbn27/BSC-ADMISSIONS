// Offline conversion, no plaintext backup. Atomic rename on the same filesystem.
import fs from 'node:fs/promises';
import path from 'node:path';
import { env } from '../src/config/env.js';
import { loadKey, seal, unseal, isSealed } from '../src/security/encryption.js';
if (!env.DOCUMENT_KEY_FILE) throw new Error('Encryption key required');
const key=loadKey(env.DOCUMENT_KEY_FILE);
const root=path.resolve(env.UPLOAD_DIR);
let converted=0;
for (const item of await fs.readdir(root,{recursive:true,withFileTypes:true})) {
  if (!item.isFile()) continue;
  const file=path.join(item.parentPath,item.name);
  const context=path.relative(root,file).split(path.sep).join('/');
  if (!/^applications\/[a-f0-9-]{36}\/[a-f0-9-]{36}$/.test(context)) continue;
  const bytes=await fs.readFile(file);
  if (isSealed(bytes)) { unseal(bytes,key,context); continue; }
  const temporary=file+'.encrypting';
  await fs.writeFile(temporary,seal(bytes,key,context),{flag:'wx',mode:0o600});
  await fs.rename(temporary,file);
  converted++;
}
console.log(`${converted} local documents encrypted; existing envelopes authenticated.`);
