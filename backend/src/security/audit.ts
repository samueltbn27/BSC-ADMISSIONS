import crypto from 'node:crypto';
import type { NextFunction, Response } from 'express';
import type { AuthedRequest } from '../middlewares/auth.js';
import { callFn } from '../db/call.js';
import { sessionStore } from '../session/store.js';
import { env } from '../config/env.js';

const uuid = /^[a-f0-9]{8}-[a-f0-9]{4}-[1-8][a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/i;
export function securityAudit(req: AuthedRequest, res: Response, next: NextFunction) {
  const correlationId = res.locals.requestId ?? crypto.randomUUID();
  res.setHeader('X-Request-Id',correlationId);
  const send = res.json.bind(res);
  res.json = ((body: unknown) => {
    const code = res.statusCode;
    if (req.method === 'GET' && code < 400) return send(body);
    const route = String(req.route?.path ?? 'unknown').slice(0,100);
    const returnedId = (body as {data?:{id?:unknown}})?.data?.id;
    const id = Object.values(req.params ?? {}).find(v => uuid.test(String(v))) ?? (uuid.test(String(returnedId)) ? returnedId : null);
    const url = new URL(req.originalUrl,'https://localhost').pathname;
    const business = url.includes('/auth/change-password') ? 'password.changed'
      : url.includes('/siswa/profil') ? 'profile.changed'
      : url.includes('/verifikasi/dokumen') ? 'document.verified'
      : url.includes('/dokumen') ? 'document.uploaded'
      : url.endsWith('/submit') ? 'application.submitted'
      : url.endsWith('/status') ? 'application.status_changed'
      : url.includes('/admin/petugas') ? 'account.changed'
      : url.includes('/pendaftaran') ? 'application.changed' : 'resource.mutation';
    const action = url.includes('/auth/login') ? 'login' : code === 403 ? 'authorization.denied' : code === 401 ? 'authentication.denied'
      : url.includes('/auth/logout') ? 'logout'
      : url.includes('/auth/register') ? 'registration' : req.method === 'GET' ? 'request.denied' : business;
    // Only whitelisted identifiers/status. No body, email, token, query, or document content.
    void callFn('record_security_event',[req.user?.id ?? null,action,route,id,
      code < 400 ? 'success' : code === 403 ? 'denied' : 'failure',correlationId,code])
      .then(() => send(body))
      .catch(() => {
        if (req.user) sessionStore.delete(req.user.sessionId);
        res.clearCookie(env.SESSION_COOKIE_NAME,{path:'/'});
        res.status(503); // fail closed when supplementary security audit cannot persist
        send({error:{code:'AUDIT_UNAVAILABLE',message:'Layanan audit sementara tidak tersedia',requestId:correlationId}});
      });
    return res;
  }) as Response['json'];
  next();
}
