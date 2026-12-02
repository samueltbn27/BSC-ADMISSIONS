import {it,expect} from 'vitest';
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {seal,unseal,loadKey} from '../src/security/encryption.js';
it('AES-GCM roundtrip, randomized nonce, authenticated object binding, corruption and wrong key',()=>{
  const key=crypto.randomBytes(32),plain=Buffer.from('synthetic document');
  const encrypted=seal(plain,key,'object-1');
  expect(unseal(encrypted,key,'object-1')).toEqual(plain);
  expect(encrypted.equals(seal(plain,key,'object-1'))).toBe(false);
  expect(encrypted.includes(plain)).toBe(false);
  expect(()=>unseal(encrypted,key,'object-2')).toThrow();
  expect(()=>unseal(encrypted,crypto.randomBytes(32),'object-1')).toThrow();
  encrypted[encrypted.length-1]^=1;
  expect(()=>unseal(encrypted,key,'object-1')).toThrow();
  expect(()=>unseal(plain,key,'object-1')).toThrow();
});
it('key loader rejects absent, weak, world-readable and symlink key files',()=>{
  const dir=fs.mkdtempSync(path.join(os.tmpdir(),'bsc-key-test-'));
  try {
    const file=path.join(dir,'key');
    expect(()=>loadKey(file)).toThrow();
    fs.writeFileSync(file,crypto.randomBytes(16),{mode:0o600});
    expect(()=>loadKey(file)).toThrow();
    fs.writeFileSync(file,crypto.randomBytes(32));
    expect(loadKey(file).length).toBe(32);
    fs.symlinkSync(file,path.join(dir,'link'));
    expect(()=>loadKey(path.join(dir,'link'))).toThrow();
    fs.chmodSync(file,0o644);
    expect(()=>loadKey(file)).toThrow();
  } finally {fs.rmSync(dir,{recursive:true});}
});
