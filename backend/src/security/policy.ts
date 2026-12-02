import type { Role } from '../session/store.js';
import { ApiError } from '../utils/http.js';

export type Action = 'application.read' | 'application.edit' | 'document.upload' | 'document.read' | 'document.verify' | 'audit.read' | 'admin.manage';
export interface Subject { id: string; role: Role }
export interface Resource { ownerId: string; status: string }
export function permits(subject: Subject | undefined, action: Action, resource?: Resource): boolean {
  if (!subject) return false;
  if (action === 'audit.read' || action === 'admin.manage') return subject.role === 'admin';
  if (!resource) return false;
  if (action === 'document.verify') return ['committee','admin'].includes(subject.role) && resource.status === 'under_review';
  if (action === 'application.edit' || action === 'document.upload') {
    return subject.role === 'applicant' && subject.id === resource.ownerId && ['draft','correction_requested'].includes(resource.status);
  }
  if (action === 'application.read' || action === 'document.read') {
    return ['committee','admin'].includes(subject.role) || (subject.role === 'applicant' && subject.id === resource.ownerId);
  }
  return false;
}
export function enforce(subject: Subject | undefined, action: Action, resource?: Resource) {
  if (!permits(subject, action, resource)) throw new ApiError(403,'FORBIDDEN','Akses ditolak oleh kebijakan sumber daya');
}
