import { env } from '../config/env.js';
import { loadKey, seal, unseal } from './encryption.js';
const key = env.DOCUMENT_KEY_FILE ? loadKey(env.DOCUMENT_KEY_FILE) : undefined;
export function encodeDocument(bytes: Buffer, storageKey: string) { return key ? seal(bytes,key,storageKey) : bytes; }
export function decodeDocument(bytes: Buffer, storageKey: string) { return key ? unseal(bytes,key,storageKey) : bytes; }
