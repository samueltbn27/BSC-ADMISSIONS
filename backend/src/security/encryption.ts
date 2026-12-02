import crypto from 'node:crypto';
import fs from 'node:fs';

const MAGIC = Buffer.from('BSCENC01');
export function loadKey(file: string): Buffer {
  const stat = fs.lstatSync(file);
  if (!stat.isFile() || stat.isSymbolicLink() || (stat.mode & 0o077) !== 0 || (process.getuid && stat.uid !== process.getuid())) {
    throw new Error('Encryption key must be a private owner-only regular file');
  }
  const key = fs.readFileSync(file);
  if (key.length !== 32) throw new Error('Encryption key must contain 32 random bytes');
  return key;
}
export function seal(plain: Buffer, key: Buffer, context: string): Buffer {
  const nonce = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv('aes-256-gcm', key, nonce, {authTagLength: 16});
  cipher.setAAD(Buffer.from(context));
  const ciphertext = Buffer.concat([cipher.update(plain), cipher.final()]);
  return Buffer.concat([MAGIC, nonce, cipher.getAuthTag(), ciphertext]);
}
export function unseal(envelope: Buffer, key: Buffer, context: string): Buffer {
  if (envelope.length < 36 || !envelope.subarray(0,8).equals(MAGIC)) throw new Error('Encrypted storage required');
  const cipher = crypto.createDecipheriv('aes-256-gcm', key, envelope.subarray(8,20), {authTagLength: 16});
  cipher.setAAD(Buffer.from(context));
  cipher.setAuthTag(envelope.subarray(20,36));
  return Buffer.concat([cipher.update(envelope.subarray(36)), cipher.final()]);
}
export function isSealed(bytes: Buffer) { return bytes.subarray(0,8).equals(MAGIC); }
