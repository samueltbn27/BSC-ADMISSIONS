// Protocol unit fixtures only. Real Keycloak login is separately evidenced in browser tests.
import {it,expect,afterAll,beforeAll} from 'vitest';
import {createServer,type Server} from 'node:http';
import {generateKeyPair,exportJWK,SignJWT} from 'jose';
import * as client from 'openid-client';
let server:Server,base:string,token:string,cfg:client.Configuration;
const keys=await generateKeyPair('RS256');
beforeAll(async()=>{
  const jwk=await exportJWK(keys.publicKey);jwk.kid='fixture';
  server=createServer((req,res)=>{
    res.setHeader('content-type','application/json');
    if(req.url==='/jwks') res.end(JSON.stringify({keys:[jwk]}));
    else res.end(JSON.stringify({access_token:'fixture-only',token_type:'Bearer',expires_in:60,id_token:token}));
  });
  await new Promise<void>(r=>server.listen(0,'127.0.0.1',r));
  base=`http://127.0.0.1:${(server.address() as {port:number}).port}`;
  cfg=new client.Configuration({issuer:base,token_endpoint:base+'/token',jwks_uri:base+'/jwks'},'test-client',undefined,client.None());
  client.allowInsecureRequests(cfg);client.enableNonRepudiationChecks(cfg);
});
afterAll(()=>new Promise<void>(r=>server.close(()=>r())));
async function issue(overrides:Record<string,unknown>={},wrongSignature=false){
  const other=wrongSignature?await generateKeyPair('RS256'):keys;
  token=await new SignJWT({sub:'synthetic',nonce:'expected-nonce',iss:base,aud:'test-client',iat:Math.floor(Date.now()/1000),exp:Math.floor(Date.now()/1000)+120,...overrides}).setProtectedHeader({alg:'RS256',kid:'fixture'}).sign(other.privateKey);
}
function grant(state='expected-state'){
  return client.authorizationCodeGrant(cfg,new URL(`https://localhost/callback?code=fixture&state=${state}`),{pkceCodeVerifier:'fixture-verifier',expectedState:'expected-state',expectedNonce:'expected-nonce',idTokenExpected:true});
}
it('valid signed OIDC token checks',async()=>{await issue();expect((await grant()).claims()?.sub).toBe('synthetic');});
it.each([{iss:'https://wrong.test'},{aud:'other-client'},{exp:1},{nonce:'wrong-nonce'}])('rejects invalid claims %j',async claims=>{await issue(claims);await expect(grant()).rejects.toThrow();});
it('rejects wrong signing key',async()=>{await issue({},true);await expect(grant()).rejects.toThrow();});
it('rejects state mismatch',async()=>{await issue();await expect(grant('attacker-state')).rejects.toThrow();});
