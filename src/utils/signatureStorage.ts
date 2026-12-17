import { User } from '../types/dar';

const SIGNATURE_STORAGE_KEY = 'sumino_remembered_signatures_v1';

const SHARED_GROUP_EMAILS = new Set([
  'satpcl@suminoaapico.com',
  'sat_production@suminoaapico.com',
]);

function readSignatureStore(): Record<string, string> {
  try {
    const raw = localStorage.getItem(SIGNATURE_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

function writeSignatureStore(store: Record<string, string>): void {
  try {
    localStorage.setItem(SIGNATURE_STORAGE_KEY, JSON.stringify(store));
  } catch (err) {
    console.warn('Could not persist digital signature to localStorage:', err);
  }
}

export function isPlaceholderSvgSignature(sig?: string): boolean {
  return Boolean(sig && sig.startsWith('data:image/svg+xml;utf8,'));
}

export function hasValidEmployeeEmail(user?: Pick<User, 'email'> | null): boolean {
  return Boolean(user && typeof user.email === 'string' && user.email.trim().includes('@'));
}

export function saveRememberedSignature(user: Partial<User>, signatureUrl: string): void {
  if (!user || !signatureUrl) return;
  const store = readSignatureStore();

  if (user.id) {
    store[`id:${user.id.trim().toLowerCase()}`] = signatureUrl;
  }

  const email = (user.email || '').trim().toLowerCase();
  if (email && email.includes('@') && !SHARED_GROUP_EMAILS.has(email)) {
    store[`email:${email}`] = signatureUrl;
  }

  const empNo = (user.username || '').trim().toLowerCase();
  // Only store by empNo when not conflicting with shared SAT0492
  if (empNo && empNo !== 'sat0492') {
    store[`emp:${empNo}`] = signatureUrl;
  }

  writeSignatureStore(store);
}

export function getRememberedSignature(user?: Partial<User> | null): string {
  if (!user) return '';
  const store = readSignatureStore();

  if (user.id) {
    const byId = store[`id:${user.id.trim().toLowerCase()}`];
    if (byId) return byId;
  }

  const email = (user.email || '').trim().toLowerCase();
  if (email && email.includes('@') && !SHARED_GROUP_EMAILS.has(email)) {
    const byEmail = store[`email:${email}`];
    if (byEmail) return byEmail;
  }

  const empNo = (user.username || '').trim().toLowerCase();
  if (empNo && empNo !== 'sat0492') {
    const byEmp = store[`emp:${empNo}`];
    if (byEmp) return byEmp;
  }

  return '';
}

export function hydrateUserWithRememberedSignature(user: User): User {
  const remembered = getRememberedSignature(user);
  const current = user.signatureUrl || '';

  // Prefer non-placeholder custom signatures; if current is real, remember it too
  if (current && !isPlaceholderSvgSignature(current)) {
    saveRememberedSignature(user, current);
    return user;
  }

  if (remembered && (!current || isPlaceholderSvgSignature(current))) {
    return {
      ...user,
      signatureUrl: remembered,
    };
  }

  return user;
}

export function sanitizeAndHydrateUsers(users: User[]): User[] {
  return users
    .filter((u) => hasValidEmployeeEmail(u))
    .map((u) => hydrateUserWithRememberedSignature(u));
}
