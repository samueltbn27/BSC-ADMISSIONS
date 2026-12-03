import {describe,it,expect} from 'vitest';
import request from 'supertest';
import fs from 'node:fs/promises';
import crypto from 'node:crypto';
import {app} from '../src/app.js';
import {env} from '../src/config/env.js';
import {runtimePool,authPool} from '../src/db/pool.js';

describe.skipIf(!process.env.RUN_SECURITY_TESTS)('Security vertical flow on marked synthetic demo database',()=>{
  it('all roles, ownership, lifecycle, encrypted upload/download, audit and logout',async()=>{
    expect(env.PGDATABASE).toBe('bsc_demo_v1');
    const fixtures=process.env.DEMO_LOCAL_DIR ?? '../.local/demo';
    const accounts=JSON.parse(await fs.readFile(fixtures+'/accounts.json','utf8'));
    async function login(email:string,password:string){
      const res=await request(app).post('/api/v1/auth/login').send({email,password});
      expect(res.status).toBe(200);
      return res.headers['set-cookie'][0].split(';')[0];
    }
    const email=`security-${crypto.randomUUID()}@example.test`,password=crypto.randomBytes(24).toString('base64url');
    expect((await request(app).post('/api/v1/auth/register').send({email,password})).status).toBe(201);
    const cookie=await login(email,password);
    const staff=accounts.find((a:any)=>a.role==='committee'), admin=accounts.find((a:any)=>a.role==='admin');
    const staffCookie=await login(staff.email,staff.password),adminCookie=await login(admin.email,admin.password);
    for (const [c,path,expected] of [[cookie,'admin/security-events',403],[staffCookie,'admin/security-events',403],[adminCookie,'admin/security-events',200],[staffCookie,'siswa/profil',403],[adminCookie,'siswa/profil',403]] as const){
      expect((await request(app).get('/api/v1/'+path).set('Cookie',c)).status).toBe(expected);
    }
    expect((await request(app).get('/api/v1/admin/security-events')).status).toBe(401);
    expect((await request(app).put('/api/v1/siswa/profil').set('Cookie',cookie).send({fullName:'Synthetic Security Applicant',birthplace:'Kota Contoh',birthDate:'2010-01-01',gender:'P',address:'Alamat sintetis',phone:'+628000000008'})).status).toBe(200);
    const catalog=(await request(app).get('/api/v1/catalog')).body.data;
    const payload={periodId:catalog.periods[0].id,majorId:catalog.majors[0].id};
    const create=await request(app).post('/api/v1/pendaftaran').set('Cookie',cookie).send(payload);
    expect(create.status).toBe(201); const id=create.body.data.id;
    expect((await request(app).post('/api/v1/pendaftaran').set('Cookie',cookie).send(payload)).status).toBe(409);
    const other=accounts.find((a:any)=>a.email==='siswa.demo@example.test');
    const otherCookie=await login(other.email,other.password);
    expect((await request(app).get('/api/v1/pendaftaran/'+id).set('Cookie',otherCookie)).status).toBe(403);
    expect((await request(app).post(`/api/v1/pendaftaran/${id}/submit`).set('Cookie',cookie)).status).toBe(400);
    const pdf=await fs.readFile(fixtures+'/fixtures/dokumen-dummy.pdf');
    for (const t of catalog.document_types.filter((t:any)=>t.is_required)) {
      const photo=t.code==='photo'; const bytes=photo?await fs.readFile(fixtures+'/fixtures/foto-dummy.png'):pdf;
      const upload=await request(app).post('/api/v1/dokumen').set('Cookie',cookie).field('applicationId',id).field('documentTypeId',String(t.id)).attach('file',bytes,{filename:photo?'photo.png':'demo.pdf',contentType:photo?'image/png':'application/pdf'});
      expect(upload.status).toBe(201);
    }
    expect((await request(app).post('/api/v1/dokumen').set('Cookie',cookie).field('applicationId',id).field('documentTypeId','1').attach('file',Buffer.from('fake'),{filename:'fake.pdf',contentType:'application/pdf'})).status).toBe(400);
    const details=(await request(app).get(`/api/v1/pendaftaran/${id}`).set('Cookie',cookie)).body.data;
    const doc=details.documents.find((d:any)=>d.mime_type==='application/pdf');
    const disk=await fs.readFile(env.UPLOAD_DIR+'/'+doc.storage_key);
    expect(disk.subarray(0,8).toString()).toBe('BSCENC01'); expect(disk.includes(Buffer.from('%PDF-'))).toBe(false);
    expect((await request(app).get(`/api/v1/dokumen/${doc.id}/download`).set('Cookie',cookie)).body).toEqual(pdf);
    expect((await request(app).get(`/api/v1/dokumen/${doc.id}/download`).set('Cookie',otherCookie)).status).toBe(403);
    expect((await request(app).post(`/api/v1/pendaftaran/${id}/submit`).set('Cookie',cookie)).status).toBe(200);
    expect((await request(app).patch(`/api/v1/pendaftaran/${id}`).set('Cookie',cookie).send({majorId:catalog.majors[1].id})).status).toBe(403);
    expect((await request(app).post(`/api/v1/pendaftaran/${id}/status`).set('Cookie',staffCookie).send({status:'under_review'})).status).toBe(200);
    for(const d of details.documents) expect((await request(app).post(`/api/v1/verifikasi/dokumen/${d.id}`).set('Cookie',staffCookie).send({status:'approved'})).status).toBe(200);
    expect((await request(app).post(`/api/v1/pendaftaran/${id}/status`).set('Cookie',staffCookie).send({status:'verified'})).status).toBe(200);
    expect((await request(app).get(`/api/v1/pendaftaran/${id}`).set('Cookie',cookie)).body.data.application.status).toBe('verified');
    const logs=(await request(app).get('/api/v1/admin/security-events?limit=100').set('Cookie',adminCookie)).body.data;
    expect(logs.logs.some((e:any)=>e.action==='authorization.denied')).toBe(true);
    expect(logs.logs.some((e:any)=>e.action==='login'&&e.result==='success')).toBe(true);
    expect(logs.logs.some((e:any)=>e.action==='application.submitted')).toBe(true);
    expect(JSON.stringify(logs)).not.toContain(password);
    await expect(runtimePool.query('DELETE FROM bsc.security_events')).rejects.toThrow();
    await expect(runtimePool.query('SELECT * FROM bsc.external_identities')).rejects.toThrow();
    await expect(authPool.query('SELECT * FROM bsc.security_events')).rejects.toThrow();
    expect((await request(app).post('/api/v1/auth/logout').set('Cookie',cookie)).status).toBe(200);
    expect((await request(app).get('/api/v1/auth/me').set('Cookie',cookie)).status).toBe(401);
  });
});
