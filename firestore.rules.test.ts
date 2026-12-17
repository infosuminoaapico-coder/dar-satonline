/**
 * Security Rules Specification Verification Matrix for SUMINO AAPICO QMS DAR Portal
 * Documents expected PERMISSION_DENIED outcomes for the Dirty Dozen adversarial payloads.
 */
export const DIRTY_DOZEN_SECURITY_CASES = [
  {
    name: '1. Unauthenticated read on /dars/dar_001',
    auth: null,
    operation: 'GET /dars/dar_001',
    expected: 'PERMISSION_DENIED'
  },
  {
    name: '2. Unverified email spoof of bootstrap admin',
    auth: { uid: 'attacker_1', email: 'info.suminoaapico@gmail.com', email_verified: false },
    operation: 'GET /users/uid_admin',
    expected: 'PERMISSION_DENIED'
  },
  {
    name: '3. Cross-user PII read on /users/{victim}/private/info',
    auth: { uid: 'other_user', email: 'other@suminoaapico.com', email_verified: true },
    operation: 'GET /users/victim_uid/private/info',
    expected: 'PERMISSION_DENIED'
  },
  {
    name: '4. Self-privilege escalation on user profile creation',
    auth: { uid: 'attacker_2', email: 'user@suminoaapico.com', email_verified: true },
    operation: 'CREATE /users/attacker_2 { role: "Admin" }',
    expected: 'PERMISSION_DENIED'
  },
  {
    name: '5. Self-privilege escalation on user profile update',
    auth: { uid: 'attacker_2', email: 'user@suminoaapico.com', email_verified: true },
    operation: 'UPDATE /users/attacker_2 { role: "QMR" }',
    expected: 'PERMISSION_DENIED'
  },
  {
    name: '6. Shadow field injection on DAR create',
    auth: { uid: 'user_1', email: 'user@suminoaapico.com', email_verified: true },
    operation: 'CREATE /dars/dar_shadow { isBypassed: true }',
    expected: 'PERMISSION_DENIED'
  },
  {
    name: '7. Owner UID spoofing on DAR create',
    auth: { uid: 'attacker_3', email: 'user@suminoaapico.com', email_verified: true },
    operation: 'CREATE /dars/dar_spoof { ownerUid: "victim_uid" }',
    expected: 'PERMISSION_DENIED'
  },
  {
    name: '8. State shortcutting to approved on DAR create',
    auth: { uid: 'user_1', email: 'user@suminoaapico.com', email_verified: true },
    operation: 'CREATE /dars/dar_fast { status: "approved" }',
    expected: 'PERMISSION_DENIED'
  },
  {
    name: '9. Terminal state modification of approved DAR by requester',
    auth: { uid: 'user_1', email: 'user@suminoaapico.com', email_verified: true },
    operation: 'UPDATE /dars/dar_approved { status: "draft", documents: [] }',
    expected: 'PERMISSION_DENIED'
  },
  {
    name: '10. ID poisoning with invalid characters or >128 length',
    auth: { uid: 'user_1', email: 'user@suminoaapico.com', email_verified: true },
    operation: 'CREATE /dars/invalid id!!@@##',
    expected: 'PERMISSION_DENIED'
  },
  {
    name: '11. Client timestamp forgery on auditLogs',
    auth: { uid: 'user_1', email: 'user@suminoaapico.com', email_verified: true },
    operation: 'CREATE /auditLogs/log_1 { createdAt: "2020-01-01T00:00:00Z" }',
    expected: 'PERMISSION_DENIED'
  },
  {
    name: '12. Deletion or modification of immutable auditLogs',
    auth: { uid: 'admin_1', email: 'info.suminoaapico@gmail.com', email_verified: true },
    operation: 'DELETE /auditLogs/log_1',
    expected: 'PERMISSION_DENIED'
  }
];
