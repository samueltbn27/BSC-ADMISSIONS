import { describe,it,expect } from 'vitest';
import { permits,type Action } from '../src/security/policy.js';
const draft={ownerId:'alice',status:'draft'};
describe('central default-deny RBAC and ABAC',()=>{
  it.each(['applicant','committee','admin'] as const)('%s resource policy',role=>{
    const subject={id:'alice',role};
    expect(permits(subject,'application.read',draft)).toBe(true);
    expect(permits(subject,'document.upload',draft)).toBe(role==='applicant');
    expect(permits(subject,'audit.read')).toBe(role==='admin');
    expect(permits(subject,'admin.manage')).toBe(role==='admin');
    expect(permits(subject,'document.verify',{...draft,status:'under_review'})).toBe(role!=='applicant');
  });
  it('denies anonymous, non-owner, locked state, unknown action and absent resource',()=>{
    expect(permits(undefined,'application.read',draft)).toBe(false);
    expect(permits({id:'bob',role:'applicant'},'document.read',draft)).toBe(false);
    expect(permits({id:'alice',role:'applicant'},'document.upload',{...draft,status:'submitted'})).toBe(false);
    expect(permits({id:'admin',role:'admin'},'unknown' as Action,draft)).toBe(false);
    expect(permits({id:'admin',role:'admin'},'document.read')).toBe(false);
  });
});
