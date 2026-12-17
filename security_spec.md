# Security Specification & Threat Model — SUMINO AAPICO QMS DAR Portal

## 1. Data Invariants
1. **Verified Identity Required**: Every Firestore read/write requires an authenticated user with `request.auth != null && request.auth.token.email_verified == true`.
2. **PII Isolation**: Email addresses and personal digital signature blobs are isolated inside `/users/{userId}/private/{privateId}`, readable and writable only by the profile owner or an Admin. Public/routing `/users/{userId}` documents contain zero PII (`email`, `phone`, `address`).
3. **Immutable Ownership & Timestamps**: Document `ownerUid`, `id`, and `createdAt` are immutable after creation; `createdAt == request.time` on create and `updatedAt == request.time` on update.
4. **No Self-Assigned Privileges**: A user registering their own `/users/{uid}` document can only assign `role == 'User'` unless already verified as an Admin. Users cannot update their own `role` or `uid`.
5. **State Machine Integrity & Terminal Locking**: New DAR documents can only be created in `'draft'` or `'pending_approval'`. Requesters cannot self-approve (`'approved'`, `'pending_qmr'`). Once `'approved'`, only QMS workflow roles (`DCC`, `QMR`, `Admin`) can record copy distributions or print counts; `'not_approved'` is locked except to Admin.
6. **Immutable Logs**: `auditLogs`, `printLogs`, and `dars/{darId}/history` are append-only (`allow update, delete: if false`).
7. **Query Enforcement**: `allow list` never trusts the client query; rules directly evaluate `resource.data.ownerUid == request.auth.uid` or RBAC lookup (`isWorkflowStaff()` / `isAdmin()`).

## 2. "Dirty Dozen" Attack Payloads (All Must Fail with `PERMISSION_DENIED`)
1. **Unauthenticated Read**: `GET /dars/dar_001` with `auth = null`.
2. **Unverified Email Spoof**: `GET /users/uid_admin` with `auth = { uid: 'attacker', token: { email: 'info.suminoaapico@gmail.com', email_verified: false } }`.
3. **PII Leakage Read**: `GET /users/victim_uid/private/info` signed in as another authenticated user `other_uid`.
4. **Self-Privilege Escalation (Create)**: `CREATE /users/attacker_uid` with `{ uid: 'attacker_uid', role: 'Admin', ... }`.
5. **Self-Privilege Escalation (Update)**: `UPDATE /users/attacker_uid` changing `role` from `'User'` to `'QMR'`.
6. **Shadow Field Injection**: `CREATE /dars/dar_shadow` including unexpected ghost key `isBypassed: true`.
7. **Identity Spoofing**: `CREATE /dars/dar_spoof` with `ownerUid: 'victim_uid'` while signed in as `attacker_uid`.
8. **State Shortcutting**: `CREATE /dars/dar_auto_approve` by regular `'User'` with `status: 'approved'`.
9. **Terminal State Tampering**: `UPDATE /dars/dar_approved` by requester trying to change `documents` or revert `status` after QMR approval.
10. **ID Poisoning (Denial of Wallet)**: `CREATE /dars/{150-char-invalid-id!@#}` exceeding 128 chars or failing `^[a-zA-Z0-9_\-]+$`.
11. **Client Timestamp Forgery**: `CREATE /auditLogs/log_fake` with `createdAt` set to a past client timestamp instead of `request.time`.
12. **Audit Log Erasure**: `DELETE /auditLogs/log_001` or `UPDATE /auditLogs/log_001` even by workflow users.
