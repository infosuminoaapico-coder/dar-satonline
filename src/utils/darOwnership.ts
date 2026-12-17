import { DARForm, User } from '../types/dar';

/**
 * Determines whether a DAR request belongs to the given user.
 * When `requestedBy.userId` matches a known internal employee ID (e.g. sat0xxx),
 * only that exact user ID owns it (preventing collisions on shared usernames).
 */
export function isDarOwnedByUser(dar: DARForm, user: User): boolean {
  const reqUserId = (dar.requestedBy?.userId || '').trim();
  if (reqUserId && reqUserId === user.id) {
    return true;
  }

  // If requestedBy.userId explicitly names a different employee record (sat... / admin...),
  // do not match via name/username fallback.
  if (reqUserId && /^(sat\d+|admin|user_)/i.test(reqUserId) && reqUserId !== user.id) {
    return false;
  }

  const nameCandidates = [user.name, user.nameTh, user.nameEng, user.nameJp]
    .filter(Boolean)
    .map((s) => s!.trim().toLowerCase());

  const reqName = (dar.requestedBy?.name || '').trim().toLowerCase();
  const reqEng = (dar.requestedBy?.nameEng || '').trim().toLowerCase();

  if ((reqName && nameCandidates.includes(reqName)) || (reqEng && nameCandidates.includes(reqEng))) {
    return true;
  }

  if (!reqUserId && user.username) {
    const uname = user.username.trim().toLowerCase();
    return reqName === uname || reqEng === uname;
  }

  return false;
}

/**
 * Restricts visible DAR requests strictly to the user's own submissions
 * when the active role is `User`. Privileged roles (`Approver`, `DCC`, `QMR`, `Admin`)
 * retain system-wide visibility according to their workflow responsibilities.
 */
export function getVisibleDarsForUser(dars: DARForm[], user: User): DARForm[] {
  if (user.role === 'User') {
    return dars.filter((dar) => isDarOwnedByUser(dar, user));
  }
  return dars;
}
