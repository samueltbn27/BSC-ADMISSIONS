import { Router } from 'express';
import crypto from 'node:crypto';
import * as oidc from 'openid-client';
import { env } from '../../config/env.js';
import { authPool } from '../../db/pool.js';
import { callFn } from '../../db/call.js';
import { sessionStore, type SessionUser } from '../../session/store.js';
import { ApiError, asyncHandler, ok } from '../../utils/http.js';

export const oidcRoutes = Router();
let config: Promise<oidc.Configuration> | undefined;
export function oidcConfig() {
  if (!env.OIDC_ISSUER) throw new ApiError(503,'OIDC_DISABLED','Login SSO belum dikonfigurasi');
  if (!config) {
    const issuer = new URL(env.OIDC_ISSUER);
    const loopback = ['localhost','127.0.0.1','[::1]'].includes(issuer.hostname);
    const execute = [oidc.enableNonRepudiationChecks];
    if (issuer.protocol === 'http:') {
      if (!env.OIDC_ALLOW_HTTP_LOOPBACK || !loopback || env.NODE_ENV === 'production') throw new Error('OIDC requires HTTPS');
      execute.push(oidc.allowInsecureRequests);
    }
    config = oidc.discovery(issuer,env.OIDC_CLIENT_ID,undefined,oidc.None(),{execute,timeout:10}).catch(err=>{config=undefined;throw err;});
  }
  return config;
}
type Pending = {state:string; nonce:string; verifier:string; expires:number};
const pending = new Map<string,Pending>();
const cookie = 'bsc_oidc_flow';
const cookieOpts = {httpOnly:true,secure:true,sameSite:'lax' as const,path:'/api/v1/auth/oidc',maxAge:300000};

oidcRoutes.get('/config',(_req,res)=>ok(res,{enabled:Boolean(env.OIDC_ISSUER)}));
oidcRoutes.get('/login',asyncHandler(async (_req,res)=>{
  const cfg = await oidcConfig();
  for (const [key,item] of pending) if (item.expires<Date.now()) pending.delete(key);
  if (pending.size>=1000) throw new ApiError(429,'RATE_LIMITED','Coba lagi nanti');
  const binding=crypto.randomBytes(32).toString('hex');
  const flow:Pending={state:oidc.randomState(),nonce:oidc.randomNonce(),verifier:oidc.randomPKCECodeVerifier(),expires:Date.now()+300000};
  pending.set(binding,flow);
  const url=oidc.buildAuthorizationUrl(cfg,{redirect_uri:env.OIDC_REDIRECT_URI!,scope:'openid profile email',response_type:'code',
    code_challenge:await oidc.calculatePKCECodeChallenge(flow.verifier),code_challenge_method:'S256',state:flow.state,nonce:flow.nonce});
  res.cookie(cookie,binding,cookieOpts);
  res.redirect(url.href);
}));
oidcRoutes.get('/callback',asyncHandler(async (req,res)=>{
  const binding=req.cookies?.[cookie];
  const flow=pending.get(binding);
  pending.delete(binding);
  res.clearCookie(cookie,{httpOnly:true,secure:true,sameSite:'lax',path:'/api/v1/auth/oidc'});
  try {
    if (!flow || flow.expires<Date.now()) throw new Error('Missing or expired transaction');
    const cfg=await oidcConfig();
    const url=new URL(env.OIDC_REDIRECT_URI!);
    url.search=new URL(req.originalUrl,'https://localhost').search;
    const tokens=await oidc.authorizationCodeGrant(cfg,url,{pkceCodeVerifier:flow.verifier,expectedState:flow.state,expectedNonce:flow.nonce,idTokenExpected:true});
    const claims=tokens.claims();
    if (!claims?.sub) throw new Error('No identity');
    // Identity links are provisioned by the DBA. Never auto-link by mutable email/role claims.
    const result=await authPool.query('SELECT bsc_auth.resolve_identity($1,$2) AS identity',[env.OIDC_ISSUER,claims.sub]);
    const user=result.rows[0]?.identity as SessionUser|undefined;
    if (!user || !['applicant','committee','admin'].includes(user.role)) throw new Error('Unlinked identity');
    const session=sessionStore.create({...user,oidc:true});
    await callFn('record_security_event',[user.id,'oidc.login','session',null,'success',res.locals.requestId ?? crypto.randomUUID(),302]);
    res.cookie(env.SESSION_COOKIE_NAME,session.sid,{httpOnly:true,secure:true,sameSite:'lax',path:'/',maxAge:env.SESSION_TTL_HOURS*3600000});
    res.redirect(new URL('/dashboard',env.ALLOWED_ORIGIN).href);
  } catch {
    await callFn('record_security_event',[null,'oidc.login','session',null,'failure',res.locals.requestId ?? crypto.randomUUID(),401]);
    throw new ApiError(401,'OIDC_FAILED','Login SSO gagal. Ulangi login atau hubungi admin untuk penautan akun.');
  }
}));
export async function oidcLogoutUrl() {
  const cfg=await oidcConfig();
  return oidc.buildEndSessionUrl(cfg,{client_id:env.OIDC_CLIENT_ID,post_logout_redirect_uri:new URL('/login',env.ALLOWED_ORIGIN).href}).href;
}
