import { AuditTrail, DARForm, PrintLog, User } from '../types/dar';
import { ensureUniqueItemIds } from './uniqueId';

const DARS_KEY = 'sumino_local_dars_v1';
const AUDITS_KEY = 'sumino_local_audits_v1';
const PRINTS_KEY = 'sumino_local_prints_v1';
const USERS_KEY = 'sumino_local_users_v1';

function readJson<T>(key: string): T | null {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return null;
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

function writeJson<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore quota errors
  }
}

export function loadLocalDars(fallback: DARForm[]): DARForm[] {
  const stored = readJson<DARForm[]>(DARS_KEY);
  if (Array.isArray(stored) && stored.length > 0) {
    return ensureUniqueItemIds(stored);
  }
  return ensureUniqueItemIds(fallback);
}

export function saveLocalDars(dars: DARForm[]): void {
  writeJson(DARS_KEY, ensureUniqueItemIds(dars));
}

export function upsertLocalDar(dar: DARForm, fallback: DARForm[]): DARForm[] {
  const current = loadLocalDars(fallback);
  const idx = current.findIndex((d) => d.id === dar.id);
  const next =
    idx !== -1
      ? current.map((d, i) => (i === idx ? dar : d))
      : [dar, ...current];
  saveLocalDars(next);
  return ensureUniqueItemIds(next);
}

export function mergeRemoteAndLocalDars(remoteDars: DARForm[]): DARForm[] {
  const local = readJson<DARForm[]>(DARS_KEY) || [];
  const map = new Map<string, DARForm>();
  for (const r of remoteDars) {
    if (r?.id) map.set(r.id, r);
  }
  // Keep any locally created DARs not yet pushed to remote server
  for (const l of local) {
    if (l?.id && !map.has(l.id)) {
      map.set(l.id, l);
    }
  }
  const merged = ensureUniqueItemIds(Array.from(map.values()));
  merged.sort((a, b) => new Date(b.createdDate).getTime() - new Date(a.createdDate).getTime());
  saveLocalDars(merged);
  return merged;
}

export function loadLocalAudits(fallback: AuditTrail[]): AuditTrail[] {
  const stored = readJson<AuditTrail[]>(AUDITS_KEY);
  if (Array.isArray(stored) && stored.length > 0) {
    return ensureUniqueItemIds(stored);
  }
  return ensureUniqueItemIds(fallback);
}

export function saveLocalAudits(audits: AuditTrail[]): void {
  writeJson(AUDITS_KEY, ensureUniqueItemIds(audits).slice(0, 200));
}

export function appendLocalAudit(audit: AuditTrail, fallback: AuditTrail[] = []): AuditTrail[] {
  const current = loadLocalAudits(fallback);
  const filtered = current.filter((a) => a.id !== audit.id);
  const next = ensureUniqueItemIds([audit, ...filtered]).slice(0, 200);
  saveLocalAudits(next);
  return next;
}

export function loadLocalPrints(fallback: PrintLog[]): PrintLog[] {
  const stored = readJson<PrintLog[]>(PRINTS_KEY);
  if (Array.isArray(stored) && stored.length > 0) {
    return ensureUniqueItemIds(stored);
  }
  return ensureUniqueItemIds(fallback);
}

export function saveLocalPrints(prints: PrintLog[]): void {
  writeJson(PRINTS_KEY, ensureUniqueItemIds(prints).slice(0, 200));
}

export function appendLocalPrint(printLog: PrintLog, fallback: PrintLog[] = []): PrintLog[] {
  const current = loadLocalPrints(fallback);
  const filtered = current.filter((p) => p.id !== printLog.id);
  const next = ensureUniqueItemIds([printLog, ...filtered]).slice(0, 200);
  saveLocalPrints(next);
  return next;
}

export function loadLocalUsers(fallback: User[]): User[] {
  const stored = readJson<User[]>(USERS_KEY);
  if (Array.isArray(stored) && stored.length > 0) {
    return ensureUniqueItemIds(stored);
  }
  return ensureUniqueItemIds(fallback);
}

export function saveLocalUsers(users: User[]): void {
  writeJson(USERS_KEY, ensureUniqueItemIds(users));
}

export function upsertLocalUser(user: User, fallback: User[]): User[] {
  const current = loadLocalUsers(fallback);
  const idx = current.findIndex((u) => u.id === user.id);
  const next =
    idx !== -1
      ? current.map((u, i) => (i === idx ? user : u))
      : [user, ...current];
  saveLocalUsers(next);
  return ensureUniqueItemIds(next);
}
