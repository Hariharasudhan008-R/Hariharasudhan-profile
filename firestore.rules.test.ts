/**
 * Security Rules Specification Verification Matrix (Phase 0 TDD)
 *
 * Documents the 12 adversarial payloads tested against firestore.rules.
 * Can be executed against the Firestore Emulator when @firebase/rules-unit-testing is installed.
 */

export interface DirtyDozenCase {
  id: string;
  name: string;
  operation: 'get' | 'list' | 'create' | 'update' | 'delete';
  path: string;
  expected: 'PERMISSION_DENIED';
  rationale: string;
}

export const DIRTY_DOZEN_CASES: DirtyDozenCase[] = [
  {
    id: 'DD-01',
    name: 'Unverified Admin Email Spoof',
    operation: 'list',
    path: 'contact_messages',
    expected: 'PERMISSION_DENIED',
    rationale: 'isAdmin() requires request.auth.token.email_verified == true.',
  },
  {
    id: 'DD-02',
    name: 'Self-Assigned Admin Record',
    operation: 'create',
    path: 'admins/attackerUid',
    expected: 'PERMISSION_DENIED',
    rationale: 'Only existing verified admin can write /admins/{uid}.',
  },
  {
    id: 'DD-03',
    name: 'Public Contact PII Read',
    operation: 'list',
    path: 'contact_messages',
    expected: 'PERMISSION_DENIED',
    rationale: 'contact_messages contain visitor PII; read/list restricted to isAdmin().',
  },
  {
    id: 'DD-04',
    name: 'Contact Message Shadow Field Injection',
    operation: 'create',
    path: 'contact_messages/msg1',
    expected: 'PERMISSION_DENIED',
    rationale: 'hasOnly() allows only name, email, subject, message, read, createdAt, updatedAt.',
  },
  {
    id: 'DD-05',
    name: 'Contact Message Pre-Read Tamper',
    operation: 'create',
    path: 'contact_messages/msg2',
    expected: 'PERMISSION_DENIED',
    rationale: 'Public create enforces incoming().read == false.',
  },
  {
    id: 'DD-06',
    name: 'Public Draft Project Leak',
    operation: 'get',
    path: 'projects/draft_proj_1',
    expected: 'PERMISSION_DENIED',
    rationale: 'Public reads require resource.data.status == "published".',
  },
  {
    id: 'DD-07',
    name: 'Orphan Project Screenshot',
    operation: 'create',
    path: 'project_images/img_orphan',
    expected: 'PERMISSION_DENIED',
    rationale: 'exists(/databases/.../projects/$(incoming().projectId)) required on create.',
  },
  {
    id: 'DD-08',
    name: 'ID Poisoning Attack',
    operation: 'create',
    path: 'skills/invalid id with spaces$$$',
    expected: 'PERMISSION_DENIED',
    rationale: 'isValidId() restricts IDs to ^[a-zA-Z0-9_-]+$ and <= 128 chars.',
  },
  {
    id: 'DD-09',
    name: 'Timestamp Forgery',
    operation: 'create',
    path: 'contact_messages/msg3',
    expected: 'PERMISSION_DENIED',
    rationale: 'createdAt and updatedAt must equal request.time.',
  },
  {
    id: 'DD-10',
    name: 'Shadow Update on Project',
    operation: 'update',
    path: 'projects/proj1',
    expected: 'PERMISSION_DENIED',
    rationale: 'hasOnly() and affectedKeys().hasOnly() reject unknown fields.',
  },
  {
    id: 'DD-11',
    name: 'Value Poisoning on Project',
    operation: 'update',
    path: 'projects/proj1',
    expected: 'PERMISSION_DENIED',
    rationale: 'isValidProject(incoming()) enforces strict types and maxLength bounds on update.',
  },
  {
    id: 'DD-12',
    name: 'Private Media Chunk Leak & Exhaustion',
    operation: 'get',
    path: 'media_files/private_doc/chunks/0',
    expected: 'PERMISSION_DENIED',
    rationale: 'Master Gate verifies parent scope == "public" for non-admins and caps chunk size.',
  },
];
