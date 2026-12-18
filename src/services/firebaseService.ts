import { User as FirebaseUser } from 'firebase/auth';
import {
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  orderBy,
  limit,
  onSnapshot,
  serverTimestamp,
  writeBatch,
  Unsubscribe,
  Timestamp,
} from 'firebase/firestore';
import { auth, db, handleFirestoreError, OperationType } from '../firebase';
import { DARForm, AuditTrail, PrintLog, User, UserRole, DistributionRow } from '../types/dar';
import { MOCK_USERS } from '../data/mockData';
import { createUniqueId, ensureUniqueItemIds } from '../utils/uniqueId';
import { safeApiFetchJson } from '../utils/apiClient';
import { appendLocalAudit } from '../utils/localPersistence';
import {
  getRememberedSignature,
  saveRememberedSignature,
  hydrateUserWithRememberedSignature,
  sanitizeAndHydrateUsers,
  isPlaceholderSvgSignature,
} from '../utils/signatureStorage';

const BOOTSTRAP_ADMIN_EMAIL = 'info.suminoaapico@gmail.com';

export function sanitizeId(raw: string): string {
  const cleaned = (raw || 'doc_' + Date.now()).replace(/[^a-zA-Z0-9_-]/g, '_');
  return cleaned.slice(0, 128) || 'doc_' + Date.now();
}

function clamp(val: unknown, max: number, fallback = ''): string {
  if (typeof val !== 'string') return fallback;
  return val.slice(0, max);
}

export function isWorkflowRole(role?: UserRole): boolean {
  return role === 'Approver' || role === 'DCC' || role === 'QMR' || role === 'Admin';
}

export function isBootstrapAdminEmail(email?: string | null): boolean {
  return (email || '').trim().toLowerCase() === BOOTSTRAP_ADMIN_EMAIL;
}

/**
 * Compress an uploaded signature image Data URL onto a transparent canvas
 * so it remains crisp and well within Firestore's 200KB field limit.
 */
export async function compressSignatureDataUrl(dataUrl: string): Promise<string> {
  if (dataUrl.length <= 140000) return dataUrl;
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      const maxW = 420;
      const maxH = 160;
      const ratio = Math.min(maxW / img.width, maxH / img.height, 1);
      const canvas = document.createElement('canvas');
      canvas.width = Math.max(1, Math.round(img.width * ratio));
      canvas.height = Math.max(1, Math.round(img.height * ratio));
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        resolve(dataUrl.slice(0, 190000));
        return;
      }
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      const compressed = canvas.toDataURL('image/png');
      resolve(compressed.length <= 190000 ? compressed : canvas.toDataURL('image/webp', 0.8));
    };
    img.onerror = () => resolve(dataUrl.slice(0, 190000));
    img.src = dataUrl;
  });
}

/**
 * Syncs the authenticated Firebase user into `/users/{uid}` and `/users/{uid}/private/info`,
 * auto-matching corporate employee metadata by email when available.
 */
export async function syncAuthenticatedUserProfile(fbUser: FirebaseUser): Promise<User> {
  const uid = sanitizeId(fbUser.uid);
  const email = (fbUser.email || '').trim().toLowerCase();
  const isBootstrap = isBootstrapAdminEmail(email);

  const matchedStaff = MOCK_USERS.find((u) => u.email.toLowerCase() === email);
  const defaultRole: UserRole = isBootstrap ? 'Admin' : 'User';

  const profileRef = doc(db, 'users', uid);
  const privateRef = doc(db, 'users', uid, 'private', 'info');

  let existingProfile: Record<string, any> | null = null;
  let existingPrivate: Record<string, any> | null = null;

  try {
    const profSnap = await getDoc(profileRef);
    if (profSnap.exists()) {
      existingProfile = profSnap.data();
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, `users/${uid}`);
  }

  try {
    const privSnap = await getDoc(privateRef);
    if (privSnap.exists()) {
      existingPrivate = privSnap.data();
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, `users/${uid}/private/info`);
  }

  if (!existingProfile) {
    const newProfilePayload = {
      uid,
      empNo: clamp(matchedStaff?.username || fbUser.email?.split('@')[0]?.toUpperCase() || 'STAFF', 64, 'STAFF'),
      name: clamp(matchedStaff?.name || fbUser.displayName || email || 'Employee', 200, 'Employee'),
      nameEng: clamp(matchedStaff?.nameEng || fbUser.displayName || '', 200),
      nameTh: clamp(matchedStaff?.nameTh || matchedStaff?.name || fbUser.displayName || '', 200),
      nameJp: clamp(matchedStaff?.nameJp || '', 200),
      department: clamp(matchedStaff?.department || (isBootstrap ? 'Quality Management (QMS)' : 'General'), 100, 'General'),
      division: clamp(matchedStaff?.division || (isBootstrap ? 'QMS' : 'QMS'), 100),
      position: clamp(matchedStaff?.position || (isBootstrap ? 'System Administrator' : 'Staff'), 120),
      role: defaultRole,
      updatedAt: serverTimestamp(),
    };
    try {
      await setDoc(profileRef, newProfilePayload);
      existingProfile = newProfilePayload;
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, `users/${uid}`);
    }
  }

  const rememberedLocalSig = getRememberedSignature({
    id: matchedStaff?.id || uid,
    username: existingProfile?.empNo || matchedStaff?.username,
    email,
  });

  if (!existingPrivate) {
    const initialSig =
      (rememberedLocalSig && !isPlaceholderSvgSignature(rememberedLocalSig) ? rememberedLocalSig : '') ||
      matchedStaff?.signatureUrl ||
      '';
    const newPrivatePayload: Record<string, any> = {
      uid,
      email: clamp(email || 'unknown@suminoaapico.com', 200),
      isFirstLogin: false,
      updatedAt: serverTimestamp(),
    };
    if (initialSig) {
      newPrivatePayload.signatureUrl = clamp(initialSig, 195000);
    }
    try {
      await setDoc(privateRef, newPrivatePayload);
      existingPrivate = newPrivatePayload;
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, `users/${uid}/private/info`);
    }
  } else if (!existingPrivate.signatureUrl && rememberedLocalSig) {
    try {
      const sigClean = clamp(await compressSignatureDataUrl(rememberedLocalSig), 195000);
      await updateDoc(privateRef, {
        signatureUrl: sigClean,
        updatedAt: serverTimestamp(),
      });
      existingPrivate = { ...existingPrivate, signatureUrl: sigClean };
    } catch {
      // Non-blocking sync of local signature to Firestore
    }
  }

  const finalRole: UserRole = isBootstrap
    ? (existingProfile?.role as UserRole) || 'Admin'
    : ((existingProfile?.role as UserRole) || 'User');

  const resolvedSignature =
    existingPrivate?.signatureUrl ||
    rememberedLocalSig ||
    matchedStaff?.signatureUrl ||
    '';

  const hydratedUser = hydrateUserWithRememberedSignature({
    id: uid,
    username: existingProfile?.empNo || matchedStaff?.username || fbUser.uid.slice(0, 8),
    name: existingProfile?.name || matchedStaff?.name || fbUser.displayName || email,
    nameEng: existingProfile?.nameEng || matchedStaff?.nameEng || fbUser.displayName || '',
    nameTh: existingProfile?.nameTh || matchedStaff?.nameTh || '',
    nameJp: existingProfile?.nameJp || matchedStaff?.nameJp || '',
    department: existingProfile?.department || matchedStaff?.department || 'General',
    division: existingProfile?.division || matchedStaff?.division || 'QMS',
    position: existingProfile?.position || matchedStaff?.position || 'Staff',
    email: existingPrivate?.email || email,
    role: finalRole,
    signatureUrl: resolvedSignature,
    isFirstLogin: false,
  });

  if (hydratedUser.signatureUrl && !isPlaceholderSvgSignature(hydratedUser.signatureUrl)) {
    saveRememberedSignature(hydratedUser, hydratedUser.signatureUrl);
  }

  return hydratedUser;
}

export async function saveUserProfileToFirestore(updatedUser: User): Promise<void> {
  if (updatedUser.signatureUrl) {
    saveRememberedSignature(updatedUser, updatedUser.signatureUrl);
  }

  const fbUser = auth.currentUser;
  if (!fbUser) return;

  const uid = sanitizeId(updatedUser.id === fbUser.uid ? fbUser.uid : updatedUser.id);
  const profileRef = doc(db, 'users', uid);
  const privateRef = doc(db, 'users', uid, 'private', 'info');

  const isTargetSelf = uid === fbUser.uid;
  const isAdminActor = isBootstrapAdminEmail(fbUser.email);
  if (!isTargetSelf && !isAdminActor) {
    return;
  }

  try {
    const snap = await getDoc(profileRef);
    if (snap.exists()) {
      const patch: Record<string, any> = {
        empNo: clamp(updatedUser.username, 64, 'STAFF'),
        name: clamp(updatedUser.name, 200, 'Employee'),
        nameEng: clamp(updatedUser.nameEng || '', 200),
        nameTh: clamp(updatedUser.nameTh || '', 200),
        nameJp: clamp(updatedUser.nameJp || '', 200),
        department: clamp(updatedUser.department, 100, 'General'),
        division: clamp(updatedUser.division || '', 100),
        position: clamp(updatedUser.position || '', 120),
        updatedAt: serverTimestamp(),
      };
      if (isAdminActor && updatedUser.role) {
        patch.role = updatedUser.role;
      }
      await updateDoc(profileRef, patch);
    } else if (isAdminActor || isTargetSelf) {
      await setDoc(profileRef, {
        uid,
        empNo: clamp(updatedUser.username, 64, 'STAFF'),
        name: clamp(updatedUser.name, 200, 'Employee'),
        nameEng: clamp(updatedUser.nameEng || '', 200),
        nameTh: clamp(updatedUser.nameTh || '', 200),
        nameJp: clamp(updatedUser.nameJp || '', 200),
        department: clamp(updatedUser.department, 100, 'General'),
        division: clamp(updatedUser.division || '', 100),
        position: clamp(updatedUser.position || '', 120),
        role: isAdminActor ? updatedUser.role : 'User',
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `users/${uid}`);
  }

  try {
    const privSnap = await getDoc(privateRef);
    const sigClean = updatedUser.signatureUrl
      ? clamp(await compressSignatureDataUrl(updatedUser.signatureUrl), 195000)
      : undefined;

    if (privSnap.exists()) {
      const privPatch: Record<string, any> = {
        email: clamp(updatedUser.email || fbUser.email || 'user@suminoaapico.com', 200),
        isFirstLogin: Boolean(updatedUser.isFirstLogin),
        updatedAt: serverTimestamp(),
      };
      if (sigClean !== undefined) {
        privPatch.signatureUrl = sigClean;
      }
      await updateDoc(privateRef, privPatch);
    } else if (isAdminActor || isTargetSelf) {
      const privCreate: Record<string, any> = {
        uid,
        email: clamp(updatedUser.email || fbUser.email || 'user@suminoaapico.com', 200),
        isFirstLogin: Boolean(updatedUser.isFirstLogin),
        updatedAt: serverTimestamp(),
      };
      if (sigClean !== undefined) {
        privCreate.signatureUrl = sigClean;
      }
      await setDoc(privateRef, privCreate);
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `users/${uid}/private/info`);
  }
}

export async function loadDirectoryWithFirebaseUsers(isAdminUser: boolean): Promise<User[]> {
  if (!auth.currentUser || !isAdminUser) {
    return sanitizeAndHydrateUsers(MOCK_USERS);
  }

  try {
    const q = query(collection(db, 'users'), limit(50));
    const snap = await getDocs(q);
    const firestoreUsers: User[] = [];

    for (const docSnap of snap.docs) {
      const d = docSnap.data();
      const uid = d.uid || docSnap.id;
      let privEmail = '';
      let privSig = '';
      try {
        const privSnap = await getDoc(doc(db, 'users', uid, 'private', 'info'));
        if (privSnap.exists()) {
          const p = privSnap.data();
          privEmail = p.email || '';
          privSig = p.signatureUrl || '';
        }
      } catch {
        // Ignore if private record unavailable
      }

      firestoreUsers.push({
        id: uid,
        username: d.empNo || '',
        name: d.name || '',
        nameEng: d.nameEng || '',
        nameTh: d.nameTh || '',
        nameJp: d.nameJp || '',
        department: d.department || 'General',
        division: d.division || '',
        position: d.position || '',
        email: privEmail,
        role: (d.role as UserRole) || 'User',
        signatureUrl: privSig || undefined,
      });
    }

    const merged = [...MOCK_USERS];
    for (const fUser of firestoreUsers) {
      const idx = merged.findIndex(
        (m) =>
          m.id === fUser.id ||
          (fUser.email && m.email.toLowerCase() === fUser.email.toLowerCase()) ||
          (fUser.username && m.username.toUpperCase() === fUser.username.toUpperCase())
      );
      if (idx !== -1) {
        merged[idx] = {
          ...merged[idx],
          role: fUser.role || merged[idx].role,
          signatureUrl: fUser.signatureUrl || merged[idx].signatureUrl,
        };
      } else if (fUser.email && fUser.email.includes('@')) {
        merged.push(fUser);
      }
    }
    return sanitizeAndHydrateUsers(merged);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'users');
  }
}

function mapFirestoreDocToDar(id: string, data: Record<string, any>): DARForm {
  return {
    id: data.id || id,
    darNo: data.darNo || '',
    createdDate: data.createdDate || new Date().toISOString().substring(0, 10),
    department: data.department || '',
    section: data.section || '',
    draft: data.draft !== false,
    status: data.status || 'draft',
    objective: data.objective || 'new_register',
    objectiveOtherDetails: data.objectiveOtherDetails || '',
    documentTypes: Array.isArray(data.documentTypes) ? data.documentTypes : [],
    documentTypeOtherDetails: data.documentTypeOtherDetails || '',
    documents: Array.isArray(data.documents) ? data.documents : [],
    hasHardCopy: Boolean(data.hasHardCopy),
    hardCopyQty: typeof data.hardCopyQty === 'number' ? data.hardCopyQty : 0,
    hasSoftFile: data.hasSoftFile !== false,
    softFileLocation: data.softFileLocation || '',
    relatedDocs: data.relatedDocs || {
      qm: false,
      qp: false,
      wi: false,
      sd: false,
      format: false,
      controlPlan: false,
      pfmea: false,
      other: false,
    },
    relatedDocsRemarks: data.relatedDocsRemarks || '',
    distributions: Array.isArray(data.distributions) ? data.distributions : [],
    requestedBy: data.requestedBy || { userId: '', name: '' },
    checkedBy: data.checkedBy || {},
    dccChecklist: data.dccChecklist || {
      checked: false,
      hasApprovedDoc: '',
      isNoCorrect: '',
      isRevisionCorrect: '',
    },
    qmrApproval: data.qmrApproval || { status: '' },
    notifyUserIds: Array.isArray(data.notifyUserIds) ? data.notifyUserIds : [],
    lastEmailSentAt: data.lastEmailSentAt || undefined,
    printCount: typeof data.printCount === 'number' ? data.printCount : 0,
    version: typeof data.version === 'number' ? data.version : 1,
  };
}

export function subscribeToDars(
  uid: string,
  role: UserRole,
  isAdminUser: boolean,
  onData: (dars: DARForm[]) => void
): Unsubscribe {
  const colRef = collection(db, 'dars');
  const q =
    isAdminUser || isWorkflowRole(role)
      ? query(colRef, orderBy('updatedAt', 'desc'), limit(100))
      : query(colRef, where('ownerUid', '==', uid), limit(100));

  return onSnapshot(
    q,
    (snapshot) => {
      const list = snapshot.docs.map((docSnap) => mapFirestoreDocToDar(docSnap.id, docSnap.data()));
      list.sort((a, b) => new Date(b.createdDate).getTime() - new Date(a.createdDate).getTime());
      onData(list);
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, 'dars');
    }
  );
}

function buildSanitizedDarFields(dar: DARForm, ownerUid: string) {
  const docs = (dar.documents || []).slice(0, 30).map((d, idx) => ({
    id: clamp(d.id || `row_${idx}`, 64, `row_${idx}`),
    no: typeof d.no === 'number' ? d.no : idx + 1,
    documentNo: clamp(d.documentNo || '', 120),
    documentName: clamp(d.documentName || '', 240),
    revision: clamp(d.revision || '00', 20),
    details: clamp(d.details || '', 1500),
    remark: clamp(d.remark || '', 500),
  }));

  if (docs.length === 0) {
    docs.push({
      id: 'row_0',
      no: 1,
      documentNo: 'DOC-001',
      documentName: 'Untitled Document',
      revision: '00',
      details: '',
      remark: '',
    });
  }

  const dists = (dar.distributions || []).slice(0, 30).map((dist) => ({
    deptCode: clamp(dist.deptCode || 'QMS', 32),
    a4Qty: Math.max(0, Math.min(1000, Number(dist.a4Qty) || 0)),
    a3Qty: Math.max(0, Math.min(1000, Number(dist.a3Qty) || 0)),
    receivedSign: dist.receivedSign ? clamp(dist.receivedSign, 100000) : '',
    receivedDate: clamp(dist.receivedDate || '', 32),
    returnSign: dist.returnSign ? clamp(dist.returnSign, 100000) : '',
    returnDate: clamp(dist.returnDate || '', 32),
    status: dist.status || 'none',
  }));

  return {
    id: sanitizeId(dar.id),
    ownerUid: sanitizeId(ownerUid),
    darNo: clamp(dar.darNo || 'DAR-TEMP', 64, 'DAR-TEMP'),
    createdDate: clamp(dar.createdDate || new Date().toISOString().substring(0, 10), 32),
    department: clamp(dar.department || 'QMS', 120, 'QMS'),
    section: clamp(dar.section || '', 120),
    draft: Boolean(dar.draft),
    status: dar.status || 'draft',
    objective: dar.objective || 'new_register',
    objectiveOtherDetails: clamp(dar.objectiveOtherDetails || '', 500),
    documentTypes: (dar.documentTypes || []).slice(0, 15).map((t) => clamp(t, 40)),
    documentTypeOtherDetails: clamp(dar.documentTypeOtherDetails || '', 500),
    documents: docs,
    hasHardCopy: Boolean(dar.hasHardCopy),
    hardCopyQty: Math.max(0, Math.min(1000, Number(dar.hardCopyQty) || 0)),
    hasSoftFile: dar.hasSoftFile !== false,
    softFileLocation: clamp(dar.softFileLocation || '', 500),
    relatedDocs: dar.relatedDocs || {
      qm: false,
      qp: false,
      wi: false,
      sd: false,
      format: false,
      controlPlan: false,
      pfmea: false,
      other: false,
    },
    relatedDocsRemarks: clamp(dar.relatedDocsRemarks || '', 1000),
    distributions: dists,
    requestedBy: {
      userId: clamp(dar.requestedBy?.userId || ownerUid, 128),
      name: clamp(dar.requestedBy?.name || '', 200),
      nameEng: clamp(dar.requestedBy?.nameEng || '', 200),
      signUrl: dar.requestedBy?.signUrl ? clamp(dar.requestedBy.signUrl, 120000) : '',
      date: clamp(dar.requestedBy?.date || '', 32),
    },
    checkedBy: {
      userId: clamp(dar.checkedBy?.userId || '', 128),
      name: clamp(dar.checkedBy?.name || '', 200),
      signUrl: dar.checkedBy?.signUrl ? clamp(dar.checkedBy.signUrl, 120000) : '',
      date: clamp(dar.checkedBy?.date || '', 32),
      comment: clamp(dar.checkedBy?.comment || '', 500),
    },
    dccChecklist: {
      userId: clamp(dar.dccChecklist?.userId || '', 128),
      checked: Boolean(dar.dccChecklist?.checked),
      hasApprovedDoc: dar.dccChecklist?.hasApprovedDoc || '',
      isNoCorrect: dar.dccChecklist?.isNoCorrect || '',
      isRevisionCorrect: dar.dccChecklist?.isRevisionCorrect || '',
      receiveDate: clamp(dar.dccChecklist?.receiveDate || '', 32),
      effectiveDate: clamp(dar.dccChecklist?.effectiveDate || '', 32),
      distributedDate: clamp(dar.dccChecklist?.distributedDate || '', 32),
      masterListDate: clamp(dar.dccChecklist?.masterListDate || '', 32),
      dccRemark: clamp(dar.dccChecklist?.dccRemark || '', 500),
    },
    qmrApproval: {
      userId: clamp(dar.qmrApproval?.userId || '', 128),
      status: dar.qmrApproval?.status || '',
      comment: clamp(dar.qmrApproval?.comment || '', 500),
      signUrl: dar.qmrApproval?.signUrl ? clamp(dar.qmrApproval.signUrl, 120000) : '',
      date: clamp(dar.qmrApproval?.date || '', 32),
    },
    notifyUserIds: (dar.notifyUserIds || []).slice(0, 50).map((id) => clamp(id, 128)),
    sharedWithUids: [],
    lastEmailSentAt: clamp(dar.lastEmailSentAt || '', 64),
    printCount: Math.max(0, Math.min(10000, Number(dar.printCount) || 0)),
    version: Math.max(1, Math.min(1000, Number(dar.version) || 1)),
  };
}

export async function saveDarToFirestore(
  dar: DARForm,
  actorUid: string,
  historyMeta?: { action: string; fromStatus?: string; toStatus?: string; comment?: string }
): Promise<void> {
  const darId = sanitizeId(dar.id);
  const darRef = doc(db, 'dars', darId);
  const fields = buildSanitizedDarFields(dar, actorUid);

  try {
    const existingSnap = await getDoc(darRef);
    const batch = writeBatch(db);

    if (!existingSnap.exists()) {
      batch.set(darRef, {
        ...fields,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      const existingData = existingSnap.data();
      const {
        id: _id,
        ownerUid: _ownerUid,
        createdDate: _createdDate,
        checkedBy: _checkedBy,
        dccChecklist: _dccChecklist,
        qmrApproval: _qmrApproval,
        printCount: _printCount,
        ...ownerEditableFields
      } = fields;
      batch.update(darRef, {
        ...ownerEditableFields,
        updatedAt: serverTimestamp(),
        ...(existingData.createdAt ? {} : { createdAt: serverTimestamp() }),
      });
    }

    if (historyMeta) {
      const histId = sanitizeId(`hist_${Date.now()}_${Math.floor(Math.random() * 1000)}`);
      const histRef = doc(db, 'dars', darId, 'history', histId);
      batch.set(histRef, {
        id: histId,
        darId,
        actorUid: sanitizeId(actorUid),
        action: clamp(historyMeta.action, 120, 'Update DAR'),
        fromStatus: clamp(historyMeta.fromStatus || '', 40),
        toStatus: clamp(historyMeta.toStatus || dar.status, 40),
        comment: clamp(historyMeta.comment || '', 1000),
        createdAt: serverTimestamp(),
      });
    }

    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `dars/${darId}`);
  }
}

export async function updateDarStatusInFirestore(
  dar: DARForm,
  actorUid: string,
  fromStatus: string,
  comment?: string
): Promise<void> {
  const darId = sanitizeId(dar.id);
  const darRef = doc(db, 'dars', darId);
  const fields = buildSanitizedDarFields(dar, actorUid);

  try {
    const snap = await getDoc(darRef);
    const batch = writeBatch(db);

    if (!snap.exists()) {
      batch.set(darRef, {
        ...fields,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      batch.update(darRef, {
        status: fields.status,
        draft: fields.draft,
        checkedBy: fields.checkedBy,
        dccChecklist: fields.dccChecklist,
        qmrApproval: fields.qmrApproval,
        distributions: fields.distributions,
        updatedAt: serverTimestamp(),
      });
    }

    const histId = sanitizeId(`hist_${Date.now()}_${Math.floor(Math.random() * 1000)}`);
    const histRef = doc(db, 'dars', darId, 'history', histId);
    batch.set(histRef, {
      id: histId,
      darId,
      actorUid: sanitizeId(actorUid),
      action: `Status ${fromStatus} -> ${dar.status}`,
      fromStatus: clamp(fromStatus, 40),
      toStatus: clamp(dar.status, 40),
      comment: clamp(comment || '', 1000),
      createdAt: serverTimestamp(),
    });

    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `dars/${darId}`);
  }
}

export async function updateDarDistributionsInFirestore(
  dar: DARForm,
  distributions: DistributionRow[],
  actorUid: string
): Promise<void> {
  const darId = sanitizeId(dar.id);
  const darRef = doc(db, 'dars', darId);
  const sanitizedFields = buildSanitizedDarFields({ ...dar, distributions }, actorUid);

  try {
    const snap = await getDoc(darRef);
    if (!snap.exists()) {
      await setDoc(darRef, {
        ...sanitizedFields,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(darRef, {
        distributions: sanitizedFields.distributions,
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `dars/${darId}`);
  }
}

export async function saveDarEmailDispatchToFirestore(params: {
  dar: DARForm;
  notifyUserIds: string[];
  lastEmailSentAt: string;
  recipients: string[];
  senderEmail?: string;
  actorUid: string;
  isAdminUser?: boolean;
  isWorkflowUser?: boolean;
}): Promise<boolean> {
  if (!auth.currentUser) return false;

  const {
    dar,
    notifyUserIds,
    lastEmailSentAt,
    recipients,
    senderEmail,
    actorUid,
    isAdminUser = false,
    isWorkflowUser = false,
  } = params;

  const darId = sanitizeId(dar.id);
  const darRef = doc(db, 'dars', darId);
  const cleanNotifyIds = (notifyUserIds || []).slice(0, 50).map((id) => clamp(id, 128));
  const cleanSentAt = clamp(lastEmailSentAt || new Date().toISOString(), 64);

  try {
    const snap = await getDoc(darRef);
    const batch = writeBatch(db);
    let wroteDarDoc = false;

    if (!snap.exists()) {
      if (isAdminUser || dar.status === 'draft' || dar.status === 'pending_approval') {
        const fields = buildSanitizedDarFields(
          {
            ...dar,
            notifyUserIds: cleanNotifyIds,
            lastEmailSentAt: cleanSentAt,
          },
          actorUid
        );
        batch.set(darRef, {
          ...fields,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        wroteDarDoc = true;
      }
    } else {
      const existingData = snap.data();
      const isDocOwner = existingData.ownerUid === actorUid;
      const existingStatus = existingData.status as string;

      if (isAdminUser) {
        batch.update(darRef, {
          notifyUserIds: cleanNotifyIds,
          lastEmailSentAt: cleanSentAt,
          updatedAt: serverTimestamp(),
        });
        wroteDarDoc = true;
      } else if (
        isDocOwner &&
        existingStatus !== 'approved' &&
        existingStatus !== 'not_approved' &&
        (existingStatus === 'draft' || existingStatus === 'pending_approval')
      ) {
        batch.update(darRef, {
          notifyUserIds: cleanNotifyIds,
          lastEmailSentAt: cleanSentAt,
          updatedAt: serverTimestamp(),
        });
        wroteDarDoc = true;
      } else if (isWorkflowUser) {
        batch.update(darRef, {
          lastEmailSentAt: cleanSentAt,
          updatedAt: serverTimestamp(),
        });
        wroteDarDoc = true;
      }
    }

    if (wroteDarDoc || snap.exists()) {
      const histId = sanitizeId(`hist_${Date.now()}_${Math.floor(Math.random() * 1000)}`);
      const histRef = doc(db, 'dars', darId, 'history', histId);
      batch.set(histRef, {
        id: histId,
        darId,
        actorUid: sanitizeId(actorUid),
        action: 'Send Email Notification',
        fromStatus: clamp(dar.status || '', 40),
        toStatus: clamp(dar.status || '', 40),
        comment: clamp(
          `From ${senderEmail || auth.currentUser.email || 'user'} -> ${recipients.length} recipient(s): ${recipients.join(', ')}`,
          1000
        ),
        createdAt: serverTimestamp(),
      });
      await batch.commit();
      return true;
    }

    return false;
  } catch (error) {
    console.warn('Could not update DAR email dispatch metadata in Firestore (falling back to audit log):', error);
    return false;
  }
}

export async function seedSampleDarsToFirestore(sampleDars: DARForm[], actorUid: string): Promise<number> {
  const subset = sampleDars.slice(0, 10);
  const batch = writeBatch(db);
  let count = 0;

  for (const dar of subset) {
    const darId = sanitizeId(dar.id);
    const ref = doc(db, 'dars', darId);
    const fields = buildSanitizedDarFields(dar, actorUid);
    batch.set(ref, {
      ...fields,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    count++;
  }

  try {
    await batch.commit();
    return count;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'dars');
  }
}

export async function deleteDarFromFirestore(darId: string): Promise<void> {
  const cleanId = sanitizeId(darId);
  try {
    await deleteDoc(doc(db, 'dars', cleanId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `dars/${cleanId}`);
  }
}

export async function loadAuditLogsFromFirestore(
  uid: string,
  role: UserRole,
  isAdminUser: boolean
): Promise<AuditTrail[]> {
  const colRef = collection(db, 'auditLogs');
  const q =
    isAdminUser || isWorkflowRole(role)
      ? query(colRef, orderBy('createdAt', 'desc'), limit(100))
      : query(colRef, where('ownerUid', '==', uid), limit(100));

  try {
    const snap = await getDocs(q);
    const list = snap.docs.map((docSnap) => {
      const d = docSnap.data();
      return {
        id: d.id || docSnap.id,
        timestamp: d.timestamp || new Date().toISOString(),
        userId: d.userId || '',
        username: d.username || '',
        role: (d.role as UserRole) || 'User',
        action: d.action || '',
        details: d.details || '',
        ipAddress: d.ipAddress || '127.0.0.1',
      };
    });
    list.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
    return ensureUniqueItemIds(list);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'auditLogs');
  }
}

export async function createAuditLogInFirestore(audit: AuditTrail, explicitOwnerUid?: string): Promise<void> {
  const fbUser = auth.currentUser;
  if (!fbUser) return;

  const logId = sanitizeId(audit.id || createUniqueId('log'));
  const ownerUid = sanitizeId(explicitOwnerUid || fbUser.uid);

  try {
    await setDoc(doc(db, 'auditLogs', logId), {
      id: logId,
      ownerUid,
      timestamp: clamp(audit.timestamp || new Date().toISOString(), 64),
      userId: clamp(audit.userId || ownerUid, 128, ownerUid),
      username: clamp(audit.username || 'SYSTEM', 128, 'SYSTEM'),
      role: audit.role || 'User',
      action: clamp(audit.action || 'Action', 120, 'Action'),
      details: clamp(audit.details || '-', 2000, '-'),
      ipAddress: clamp(audit.ipAddress || '127.0.0.1', 64),
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `auditLogs/${logId}`);
  }
}

export async function loadPrintLogsFromFirestore(
  uid: string,
  role: UserRole,
  isAdminUser: boolean
): Promise<PrintLog[]> {
  const colRef = collection(db, 'printLogs');
  const q =
    isAdminUser || isWorkflowRole(role)
      ? query(colRef, orderBy('createdAt', 'desc'), limit(100))
      : query(colRef, where('ownerUid', '==', uid), limit(100));

  try {
    const snap = await getDocs(q);
    const list = snap.docs.map((docSnap) => {
      const d = docSnap.data();
      return {
        id: d.id || docSnap.id,
        darId: d.darId || '',
        darNo: d.darNo || '',
        printedBy: d.printedBy || '',
        printedByRole: d.printedByRole || '',
        timestamp: d.timestamp || new Date().toISOString(),
        reason: d.reason || '',
      };
    });
    list.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
    return ensureUniqueItemIds(list);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'printLogs');
  }
}

export async function createPrintLogInFirestore(printLog: PrintLog): Promise<void> {
  const fbUser = auth.currentUser;
  if (!fbUser) return;

  const printId = sanitizeId(printLog.id || createUniqueId('print'));
  const ownerUid = sanitizeId(fbUser.uid);

  try {
    await setDoc(doc(db, 'printLogs', printId), {
      id: printId,
      ownerUid,
      darId: clamp(printLog.darId || 'new_dar', 128, 'new_dar'),
      darNo: clamp(printLog.darNo || 'N/A', 64, 'N/A'),
      printedBy: clamp(printLog.printedBy || fbUser.email || 'User', 200, 'User'),
      printedByRole: clamp(printLog.printedByRole || 'DCC', 64),
      timestamp: clamp(printLog.timestamp || new Date().toISOString(), 64),
      reason: clamp(printLog.reason || 'Print controlled copy', 500),
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `printLogs/${printId}`);
  }
}

/**
 * Unified helper for components recording audit events:
 * Writes to Firestore when signed into Firebase Auth, and mirrors to Express API.
 */
export async function recordAuditEvent(audit: AuditTrail): Promise<void> {
  appendLocalAudit(audit);
  if (auth.currentUser) {
    await createAuditLogInFirestore(audit);
  }
  await safeApiFetchJson('/api/audits', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(audit),
  });
}
