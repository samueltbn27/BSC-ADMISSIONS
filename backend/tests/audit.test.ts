import express from 'express';
import request from 'supertest';
import {afterEach,describe,expect,it,vi} from 'vitest';
vi.mock('../src/db/call.js',()=>({callFn:vi.fn()}));
import {callFn} from '../src/db/call.js';
import {securityAudit} from '../src/security/audit.js';
import {sessionStore} from '../src/session/store.js';
import type {AuthedRequest} from '../src/middlewares/auth.js';

const actor='00000000-0000-4000-8000-000000000001';
const mock=vi.mocked(callFn);
afterEach(()=>mock.mockReset());
describe('Supplementary audit failure and data minimization',()=>{
  it('records trusted actor/status/correlation without request secrets',async()=>{
    mock.mockResolvedValue('event');
    const app=express();
    app.use(express.json(),securityAudit);
    app.post('/api/v1/auth/login',(req:AuthedRequest,res)=>{
      req.user={id:actor,email:'synthetic@example.test',role:'applicant',sessionId:'server-session'};
      res.json({data:{loggedIn:true}});
    });
    const response=await request(app).post('/api/v1/auth/login').send({password:'never-audit-this',email:'private@example.test'});
    expect(response.status).toBe(200);
    expect(mock).toHaveBeenCalledWith('record_security_event',[actor,'login','/api/v1/auth/login',null,'success',response.headers['x-request-id'],200]);
    expect(JSON.stringify(mock.mock.calls)).not.toContain('never-audit-this');
    expect(JSON.stringify(mock.mock.calls)).not.toContain('private@example.test');
  });
  it('logs denied GETs while skipping successful public reads',async()=>{
    mock.mockResolvedValue('event');
    const app=express();app.use(securityAudit);
    app.get('/api/v1/catalog',(_req,res)=>res.json({data:{}}));
    app.get('/api/v1/admin',(_req,res)=>res.status(403).json({error:{code:'FORBIDDEN'}}));
    expect((await request(app).get('/api/v1/catalog')).status).toBe(200);
    expect(mock).not.toHaveBeenCalled();
    expect((await request(app).get('/api/v1/admin')).status).toBe(403);
    expect(mock.mock.calls[0][1]?.[1]).toBe('authorization.denied');
  });
  it('returns safe 503 and revokes current session when audit storage fails',async()=>{
    mock.mockRejectedValue(new Error('private database error'));
    const session=sessionStore.create({id:actor,email:'synthetic@example.test',role:'applicant'});
    const app=express();app.use(securityAudit);
    app.post('/api/v1/mutation',(req:AuthedRequest,res)=>{
      req.user={...session,sessionId:session.sid};res.json({data:{updated:true}});
    });
    const response=await request(app).post('/api/v1/mutation');
    expect(response.status).toBe(503);
    expect(response.body.error.code).toBe('AUDIT_UNAVAILABLE');
    expect(response.body.error.requestId).toBe(response.headers['x-request-id']);
    expect(JSON.stringify(response.body)).not.toContain('private database error');
    expect(sessionStore.get(session.sid)).toBeNull();
    expect(response.headers['set-cookie'][0]).toContain('Expires=Thu, 01 Jan 1970');
  });
});
