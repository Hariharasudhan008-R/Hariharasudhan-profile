# Security Specification (Phase 0 — Payload-First TDD)

## 1. Data Invariants
1. Only a verified Google user (`email_verified == true`) matching the authorized admin email (`sudhanramesh450@gmail.com`) can create, update, or delete portfolio content, settings, sections, media files, or activity logs.
2. Public visitors can read only published projects (`status == 'published'`) and screenshots linked to published projects (`projectStatus == 'published'`). Draft projects are strictly admin-only.
3. Public visitors can `create` validated documents in `/contact_messages/{messageId}` with `read == false` and no AI triage fields; they can never `get`, `list`, `update`, or `delete` contact messages (strict PII isolation).
4. Timestamps (`createdAt`, `updatedAt`) must match `request.time` on creation and `updatedAt` must match `request.time` on update. `createdAt` is immutable.
5. Every string and array is bounded by explicit `.size()` caps synchronized with `firebase-blueprint.json`. Document IDs match `^[a-zA-Z0-9_-]+$` and `<= 128` chars.
6. Every `allow update` validates `isValid[Entity](incoming())` and enforces `affectedKeys().hasOnly(...)`.
7. Media chunks under `/media_files/{mediaId}/chunks/{chunkId}` check parent existence and scope via `get()` (Master Gate).

## 2. The "Dirty Dozen" Attack Payloads
1. **Unverified Admin Email Spoof**: `{ auth: { email: "sudhanramesh450@gmail.com", email_verified: false } }` reading `/contact_messages` -> **DENIED**.
2. **Self-Assigned Admin Record**: Non-admin authenticated user writing `/admins/{uid}` with `{ email: "x@y.com", role: "owner" }` -> **DENIED**.
3. **Public Contact PII Read**: Anonymous or non-admin authenticated user reading/listing `/contact_messages` -> **DENIED**.
4. **Contact Message Shadow Field Injection**: Anonymous create on `/contact_messages/m1` adding `aiPriority: "high"` or `isAdmin: true` -> **DENIED**.
5. **Contact Message Pre-Read Tamper**: Anonymous create on `/contact_messages/m1` with `read: true` -> **DENIED**.
6. **Public Draft Project Leak**: Anonymous `get`/`list` of `/projects` where `status == "draft"` -> **DENIED**.
7. **Orphan Project Screenshot**: Admin create on `/project_images/img1` with non-existent `projectId: "missing_proj"` -> **DENIED**.
8. **ID Poisoning Attack**: Create on `/skills/<1500 char id>` or ID containing `$` / spaces -> **DENIED**.
9. **Timestamp Forgery**: Create on `/contact_messages/m2` with client-supplied `createdAt: "2020-01-01T00:00:00Z"` instead of `request.time` -> **DENIED**.
10. **Shadow Update on Project**: Admin update adding `ghostField: true` outside `hasOnly` -> **DENIED**.
11. **Value Poisoning on Project**: Admin update setting `title: 12345` or 10KB string -> **DENIED**.
12. **Media Chunk Exhaustion / Scope Leak**: Public read of `/media_files/{privateId}/chunks/0` or oversized chunk `> 450000` chars -> **DENIED**.
