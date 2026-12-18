import React, { useState, useEffect } from 'react';
import { translations } from './translations';
import { MOCK_USERS, INITIAL_DARS, INITIAL_AUDITS, INITIAL_PRINTS } from './data/mockData';
import { DARForm, User, AuditTrail, PrintLog, DARStatus, DistributionRow } from './types/dar';

// Import components
import Sidebar from './components/Sidebar';
import DashboardView from './components/DashboardView';
import DarFormView, { EmailDispatchedPayload } from './components/DarFormView';
import ApprovalHub from './components/ApprovalHub';
import DistributionAndRecall from './components/DistributionAndRecall';
import ReportAndAuditView from './components/ReportAndAuditView';
import UserManagementView from './components/UserManagementView';
import SystemSettingsView from './components/SystemSettingsView';

// New requested screens
import LoginView from './components/LoginView';
import MyRequestsView from './components/MyRequestsView';
import ProfileView from './components/ProfileView';
import RoleManagementView from './components/RoleManagementView';

import { Menu, X, Landmark, ShieldCheck, User as UserIcon, LogOut, Cloud, UploadCloud, Mail, ExternalLink } from 'lucide-react';
import { onAuthStateChanged, signInWithPopup, signOut, User as FirebaseUser } from 'firebase/auth';
import { auth, googleProvider } from './firebase';
import {
  syncAuthenticatedUserProfile,
  loadDirectoryWithFirebaseUsers,
  subscribeToDars,
  saveDarToFirestore,
  saveDarEmailDispatchToFirestore,
  updateDarStatusInFirestore,
  updateDarDistributionsInFirestore,
  saveUserProfileToFirestore,
  loadAuditLogsFromFirestore,
  loadPrintLogsFromFirestore,
  recordAuditEvent,
  seedSampleDarsToFirestore,
  isBootstrapAdminEmail,
  isWorkflowRole
} from './services/firebaseService';
import {
  sanitizeAndHydrateUsers,
  hydrateUserWithRememberedSignature,
  saveRememberedSignature,
} from './utils/signatureStorage';
import { createUniqueId, ensureUniqueItemIds } from './utils/uniqueId';
import { getVisibleDarsForUser } from './utils/darOwnership';
import { safeApiFetchJson } from './utils/apiClient';
import {
  loadLocalDars,
  saveLocalDars,
  upsertLocalDar,
  mergeRemoteAndLocalDars,
  loadLocalAudits,
  saveLocalAudits,
  appendLocalAudit,
  loadLocalPrints,
  saveLocalPrints,
  loadLocalUsers,
  saveLocalUsers,
  upsertLocalUser
} from './utils/localPersistence';

export default function App() {
  // Global States
  const [lang, setLang] = useState<'TH' | 'JP'>('TH');
  const [tab, setTab] = useState<string>('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Authentication & session flow states
  const [authReady, setAuthReady] = useState<boolean>(false);
  const [firebaseUser, setFirebaseUser] = useState<FirebaseUser | null>(null);
  const [isSeedingFirebase, setIsSeedingFirebase] = useState<boolean>(false);
  const [isLoggedIn, setIsLoggedIn] = useState<boolean>(() => {
    return localStorage.getItem('sumino_is_logged_in') !== 'false';
  });

  // DB States (initialized from localStorage cache so Netlify static hosting preserves all saves)
  const [allUsers, setAllUsers] = useState<User[]>(() =>
    sanitizeAndHydrateUsers(loadLocalUsers(MOCK_USERS))
  );
  const [currentUser, setCurrentUser] = useState<User>(() => {
    const initialUsers = sanitizeAndHydrateUsers(loadLocalUsers(MOCK_USERS));
    const savedId = localStorage.getItem('sumino_active_user');
    const found = savedId ? initialUsers.find((u) => u.id === savedId) : null;
    return hydrateUserWithRememberedSignature(found || initialUsers[0] || MOCK_USERS[0]);
  });
  const [dars, setDars] = useState<DARForm[]>(() => loadLocalDars(INITIAL_DARS));
  const [audits, setAudits] = useState<AuditTrail[]>(() => loadLocalAudits(INITIAL_AUDITS));
  const [prints, setPrints] = useState<PrintLog[]>(() => loadLocalPrints(INITIAL_PRINTS));
  
  // Selected active loaded DAR
  const [activeDarForForm, setActiveDarForForm] = useState<DARForm | null>(null);
  const [deepLinkHandled, setDeepLinkHandled] = useState<boolean>(false);

  // UI Toast & Pending Mailto Fallback Banner state
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'info' | 'error' } | null>(null);
  const [pendingMailtoDraft, setPendingMailtoDraft] = useState<{
    darNo: string;
    recipientCount: number;
    mailtoUrl: string;
  } | null>(null);

  const triggerToast = (msg: string, type: 'success' | 'info' | 'error' = 'success') => {
    setToast({ message: msg, type });
    setTimeout(() => {
      setToast(null);
    }, 4500);
  };

  // Support deep links from email notifications (e.g. ?tab=approval&darNo=DAR-2025-001)
  useEffect(() => {
    if (!authReady || !isLoggedIn || deepLinkHandled) return;
    const params = new URLSearchParams(window.location.search);
    const targetTab = params.get('tab');
    const targetDarNo = params.get('darNo');

    if (!targetTab && !targetDarNo) {
      setDeepLinkHandled(true);
      return;
    }

    const matchedDar = targetDarNo
      ? dars.find((d) => d.darNo.toLowerCase() === targetDarNo.trim().toLowerCase() || d.id === targetDarNo.trim())
      : undefined;

    if (targetDarNo && dars.length === 0) {
      return;
    }

    if (matchedDar) {
      setActiveDarForForm(matchedDar);
    }

    const validTabs = [
      'dashboard',
      'dar_form',
      'my_requests',
      'approval',
      'distribution',
      'recall',
      'reports',
      'audit_logs',
      'users',
      'profile',
      'roles',
      'settings'
    ];
    if (targetTab && validTabs.includes(targetTab)) {
      setTab(targetTab);
    } else if (matchedDar) {
      setTab('dar_form');
    }

    setDeepLinkHandled(true);
  }, [authReady, isLoggedIn, deepLinkHandled, dars]);

  // 1. Firebase Auth State Gate
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (fbUser) => {
      setFirebaseUser(fbUser);
      if (fbUser) {
        try {
          const syncedUser = await syncAuthenticatedUserProfile(fbUser);
          setCurrentUser(syncedUser);
          setIsLoggedIn(true);
          localStorage.setItem('sumino_active_user', syncedUser.id);
          localStorage.setItem('sumino_is_logged_in', 'true');

          const isAdminAccount = isBootstrapAdminEmail(fbUser.email) || syncedUser.role === 'Admin';
          const [dirUsers, fbAudits, fbPrints] = await Promise.all([
            loadDirectoryWithFirebaseUsers(isAdminAccount),
            loadAuditLogsFromFirestore(fbUser.uid, syncedUser.role, isAdminAccount),
            loadPrintLogsFromFirestore(fbUser.uid, syncedUser.role, isAdminAccount)
          ]);
          setAllUsers(dirUsers);
          setAudits(ensureUniqueItemIds(fbAudits));
          setPrints(ensureUniqueItemIds(fbPrints));
        } catch (err) {
          console.error('Firebase initial sync error:', err);
        }
      }
      setAuthReady(true);
    });

    return () => unsubscribe();
  }, []);

  // 2. Live Firestore Subscription when Firebase Auth is active, else Express fallback
  useEffect(() => {
    if (!authReady) return;

    if (firebaseUser) {
      const isAdminAccount = isBootstrapAdminEmail(firebaseUser.email) || currentUser.role === 'Admin';
      const unsubscribeDars = subscribeToDars(
        firebaseUser.uid,
        currentUser.role,
        isAdminAccount,
        (liveDars) => {
          setDars(ensureUniqueItemIds(liveDars));
        }
      );
      return () => unsubscribeDars();
    }

    // Fallback when using local corporate email session without Firebase Auth popup
    safeApiFetchJson<User[]>('/api/users').then((res) => {
      const source = res.ok && Array.isArray(res.data) ? res.data : loadLocalUsers(MOCK_USERS);
      const cleanUsers = sanitizeAndHydrateUsers(source);
      saveLocalUsers(cleanUsers);
      setAllUsers(cleanUsers);
      const saved = localStorage.getItem('sumino_active_user');
      if (saved) {
        const found = cleanUsers.find((u: User) => u.id === saved);
        if (found) setCurrentUser(hydrateUserWithRememberedSignature(found));
      } else {
        const def = cleanUsers.find((x: User) => x.id === 'sat0325') || cleanUsers[0] || MOCK_USERS[0];
        setCurrentUser(hydrateUserWithRememberedSignature(def));
      }
    });

    safeApiFetchJson<DARForm[]>('/api/dars').then((res) => {
      if (res.ok && Array.isArray(res.data)) {
        setDars(mergeRemoteAndLocalDars(res.data));
      } else {
        setDars(loadLocalDars(INITIAL_DARS));
      }
    });

    safeApiFetchJson<AuditTrail[]>('/api/audits').then((res) => {
      if (res.ok && Array.isArray(res.data)) {
        const cleaned = ensureUniqueItemIds(res.data);
        saveLocalAudits(cleaned);
        setAudits(cleaned);
      } else {
        setAudits(loadLocalAudits(INITIAL_AUDITS));
      }
    });

    safeApiFetchJson<PrintLog[]>('/api/prints').then((res) => {
      if (res.ok && Array.isArray(res.data)) {
        const cleaned = ensureUniqueItemIds(res.data);
        saveLocalPrints(cleaned);
        setPrints(cleaned);
      } else {
        setPrints(loadLocalPrints(INITIAL_PRINTS));
      }
    });
  }, [authReady, firebaseUser, currentUser.role]);

  // Connect Firebase Auth directly from top navbar
  const handleConnectFirebase = async () => {
    try {
      await signInWithPopup(auth, googleProvider);
      triggerToast(
        lang === 'TH' ? 'เชื่อมต่อ Firebase Cloud Firestore สำเร็จแล้ว' : 'Firebase Cloud Firestore 連携が完了しました',
        'success'
      );
    } catch (err: any) {
      if (err?.code === 'auth/unauthorized-domain') {
        triggerToast(
          lang === 'TH'
            ? `โดเมน ${window.location.hostname} ยังไม่ได้เพิ่มใน Firebase Authorized Domains (ระบบยังคงบันทึกข้อมูลในเบราว์เซอร์ได้ปกติ)`
            : `${window.location.hostname} が Firebase 承認済みドメインに未登録です（ブラウザ保存は引き続き有効です）`,
          'info'
        );
      } else {
        triggerToast(err?.message || 'Firebase Auth failed', 'error');
      }
    }
  };

  // Explicit user-triggered sample seed to Firestore (never runs on mount)
  const handleSeedSampleDars = async () => {
    if (!firebaseUser) return;
    setIsSeedingFirebase(true);
    try {
      const count = await seedSampleDarsToFirestore(INITIAL_DARS, firebaseUser.uid);
      triggerToast(
        lang === 'TH'
          ? `นำเข้าข้อมูลตัวอย่าง ${count} รายการขึ้น Cloud Firestore สำเร็จแล้ว`
          : `サンプルDARデータ ${count}件をCloud Firestoreへ同期しました`,
        'success'
      );
    } catch (err: any) {
      triggerToast(err?.message || 'Seed failed', 'error');
    } finally {
      setIsSeedingFirebase(false);
    }
  };

  // Update active user memory
  const handleSetCurrentUser = (u: User) => {
    const hydrated = hydrateUserWithRememberedSignature(u);
    setCurrentUser(hydrated);
    localStorage.setItem('sumino_active_user', hydrated.id);
    localStorage.setItem('sumino_is_logged_in', 'true');
    triggerToast(lang === 'TH' ? `สลับขอบเขตผู้ถือสิทธิ์เป็นคุณ ${hydrated.nameTh || hydrated.name}` : `Swapped active role identity to @${hydrated.username}`, 'info');
  };

  const handleLoginSuccess = (u: User) => {
    const hydrated = hydrateUserWithRememberedSignature(u);
    setCurrentUser(hydrated);
    setIsLoggedIn(true);
    localStorage.setItem('sumino_active_user', hydrated.id);
    localStorage.setItem('sumino_is_logged_in', 'true');
    setTab('dashboard');
    triggerToast(lang === 'TH' ? `ลงชื่อเข้าใช้งานสำเร็จ คุณ ${hydrated.nameTh || hydrated.name}` : `Successfully logged in as ${hydrated.nameEng || hydrated.username}`, 'success');
  };

  const handleLogout = async () => {
    if (auth.currentUser) {
      try {
        await signOut(auth);
      } catch (err) {
        console.error('Sign out error:', err);
      }
    }
    setIsLoggedIn(false);
    localStorage.setItem('sumino_is_logged_in', 'false');
    triggerToast(lang === 'TH' ? 'ออกจากระบบสำหรับผู้ใช้งานเรียบร้อย' : 'Signed out from session console.', 'info');
  };

  // Save/Update DAR entry
  const handleSaveDar = async (updatedForm: DARForm) => {
    let savedCloud = false;
    try {
      // Always persist locally first so Netlify static deployments never lose saves
      const updatedList = upsertLocalDar(updatedForm, dars);
      setDars(updatedList);

      if (firebaseUser) {
        try {
          await saveDarToFirestore(updatedForm, firebaseUser.uid, {
            action: updatedForm.draft ? 'Save DAR Draft' : 'Submit DAR Flow',
            toStatus: updatedForm.status,
            comment: updatedForm.documents?.[0]?.details || ''
          });
          savedCloud = true;
          const isAdminAccount = isBootstrapAdminEmail(firebaseUser.email) || currentUser.role === 'Admin';
          const fbAudits = await loadAuditLogsFromFirestore(firebaseUser.uid, currentUser.role, isAdminAccount);
          setAudits(ensureUniqueItemIds(fbAudits));
        } catch (fbErr) {
          console.warn('Firestore save failed; kept in local storage backup:', fbErr);
        }
      }

      // Mirror to Express REST store when backend API is present
      const apiSave = await safeApiFetchJson('/api/dars', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updatedForm)
      });

      if (!firebaseUser) {
        const resAudits = await safeApiFetchJson<AuditTrail[]>('/api/audits');
        if (resAudits.ok && Array.isArray(resAudits.data)) {
          const cleaned = ensureUniqueItemIds(resAudits.data);
          saveLocalAudits(cleaned);
          setAudits(cleaned);
        } else {
          setAudits(loadLocalAudits(audits));
        }
      }

      triggerToast(
        savedCloud
          ? (lang === 'TH'
              ? `บันทึกคำขอ ${updatedForm.darNo} ลงฐานข้อมูล Firebase Cloud Firestore เรียบร้อยแล้ว!`
              : `${updatedForm.darNo} を Firebase Cloud Firestore に保存しました！`)
          : apiSave.ok
          ? (lang === 'TH'
              ? `บันทึกคำขอ ${updatedForm.darNo} ลงฐานข้อมูลระบบเรียบร้อยแล้ว!`
              : `${updatedForm.darNo} を保存しました！`)
          : (lang === 'TH'
              ? `บันทึกคำขอ ${updatedForm.darNo} สำเร็จแล้ว (เก็บข้อมูลในเบราว์เซอร์ถาวร — เชื่อมต่อ Google เพื่อซิงค์ข้ามเครื่อง)`
              : `${updatedForm.darNo} を保存しました（端末に保存済み）`),
        'success'
      );
      setTab('dashboard');
    } catch (err) {
      console.error(err);
      triggerToast(lang === 'TH' ? 'บันทึกลงฐานข้อมูลไม่สำเร็จ กรุณาลองใหม่' : 'Operation failed', 'error');
    }
  };

  // Workflow Action state modifier (DCC approvals / QMR approvals / Department reviews)
  const handleUpdateDarStatus = async (darId: string, newStatus: DARStatus, comment?: string) => {
    const originalDar = dars.find(d => d.id === darId);
    if (!originalDar) return;

    // Create shallow copy and update status
    const updated: DARForm = { ...originalDar, status: newStatus };

    // Set signature elements depending on who approves
    const currentDateStr = new Date().toISOString().substring(0, 10);
    const signatureUrl = currentUser.signatureUrl || 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="100" height="40"><text x="10" y="25" font-family="Georgia" font-size="14" font-style="italic" fill="darkblue">SUMINO_PAD</text></svg>';

    let logAction = 'Review State Changed';
    let logDetail = `ปรับสถานะเป็น ${newStatus}`;

    if (newStatus === 'pending_dcc') {
      // Approver department signed off!
      updated.checkedBy = {
        userId: currentUser.id,
        name: currentUser.nameTh || currentUser.name,
        signUrl: signatureUrl,
        date: currentDateStr,
        comment: comment || 'อนุมัติตรวจสอบเนื้อหาใบคำร้องเบื้องต้นเพื่อส่ง DCC'
      };
      logAction = 'Department Approved';
      logDetail = `หัวหน้าแแผนกอนุมัติและเซ็นเอกสารแล้ว ส่งคลัง DCC กลาง`;
    } 
    else if (newStatus === 'pending_qmr') {
      // DCC Approved Checklist Checklist! Change status to Pending QMR final approval
      updated.dccChecklist = {
        userId: currentUser.id,
        checked: true,
        receiveDate: currentDateStr,
        effectiveDate: new Date(Date.now() + 7 * 86400000).toISOString().substring(0, 10), // receive + 7 days
        dccRemark: comment || 'ผ่านการตรวจสอบ checklist DCC ครบถ้วนและเซ็นต์อนุมัติเพื่อเสนอกรรมการ QMR',
        hasApprovedDoc: 'OK',
        isNoCorrect: 'OK',
        isRevisionCorrect: 'OK'
      };
      logAction = 'DCC Verified Checklist';
      logDetail = `DCC ตรวจคุณสมบัติเอกสารเรียบร้อย ปรับสถานะเป็น "รอ QMR อนุมัติขั้นสุดท้าย"`;
    } 
    else if (newStatus === 'approved') {
      // QMR approves final release! Update status to 'approved' and moves to Document Distribution!
      updated.qmrApproval = {
        userId: currentUser.id,
        status: 'Approved',
        comment: comment || 'อนุมัติประกาศใช้ระบบเอกสารคุณภาพออนไลน์ มีผลบังคับใช้วันนี้',
        signUrl: signatureUrl,
        date: currentDateStr
      };
      
      // Initialize automatic distribution rows (idle state) for departments
      const depts = ['QA/QC', 'Production', 'PC&L', 'Administration', 'Engineering'];
      updated.distributions = depts.map(dept => ({
        deptCode: dept,
        a4Qty: 1,
        a3Qty: 0,
        status: 'pending' // pending distribution
      }));

      logAction = 'QMR Final Approved';
      logDetail = `QMR ลงนามปล่อยจัดทำเอกสารอย่างเป็นทางการแล้ว เอกสารเข้าสู่ระบบควบคุม (Distribution Page Open)`;
    } 
    else if (newStatus === 'rejected') {
      // Rejected by Department or DCC or QMR. Save comment and revert status
      updated.checkedBy = {
        userId: currentUser.id,
        name: currentUser.nameTh || currentUser.name,
        signUrl: signatureUrl,
        date: currentDateStr,
        comment: comment || 'ส่งเรื่องกลับ: ข้อความหรือไฟล์แนบไม่ถูกต้อง กรุณาตรวจสอบข้อมูล'
      };
      logAction = 'Document Rejected';
      logDetail = `คำขอถูกปฏิเสธโดยผู้ตรวจเนื่องจาก: "${comment || 'ไม่พบคำอธิบาย'}" เรื่องตีกลับคืนเจ้าของงาน`;
    }
    else if (newStatus === 'not_approved') {
      // Rejected by QMR 
      updated.qmrApproval = {
        userId: currentUser.id,
        status: 'Not_Approved',
        comment: comment || 'ปฏิเสธอนุมัติขั้นตอนสุดท้ายเอกสารตีกลับ',
        signUrl: signatureUrl,
        date: currentDateStr
      };
      logAction = 'QMR Rejected';
      logDetail = `QMR ไม่ยอมรับการบังคับใช้วันนี้ เอกสารเข้าเงื่อนไขยกเลิก (not_approved)`;
    }

    // Prepare API audit trace log object
    const auditRecord: AuditTrail = {
      id: createUniqueId('log'),
      timestamp: new Date().toISOString(),
      userId: currentUser.id,
      username: currentUser.username,
      role: currentUser.role,
      action: logAction,
      details: `[DAR-${originalDar.darNo || 'TEMP'}] ${logDetail}`,
      ipAddress: '127.0.0.1'
    };

    try {
      const updatedLocalDars = upsertLocalDar(updated, dars);
      setDars(updatedLocalDars);
      const localAuditsNext = appendLocalAudit(auditRecord, audits);
      setAudits(localAuditsNext);

      if (firebaseUser) {
        await updateDarStatusInFirestore(updated, firebaseUser.uid, originalDar.status, comment);
        await recordAuditEvent(auditRecord);
        const isAdminAccount = isBootstrapAdminEmail(firebaseUser.email) || currentUser.role === 'Admin';
        const fbAudits = await loadAuditLogsFromFirestore(firebaseUser.uid, currentUser.role, isAdminAccount);
        setAudits(ensureUniqueItemIds(fbAudits));
      } else {
        await safeApiFetchJson('/api/audits', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(auditRecord)
        });
        const res = await safeApiFetchJson<AuditTrail[]>('/api/audits');
        if (res.ok && Array.isArray(res.data)) {
          const cleaned = ensureUniqueItemIds(res.data);
          saveLocalAudits(cleaned);
          setAudits(cleaned);
        }
      }

      await safeApiFetchJson('/api/dars', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updated)
      });

      triggerToast(lang === 'TH' ? 'ประมวลผลอนุมัติและปรับสถานะขั้นตอนเรียบร้อย!' : 'Workflow state finalized.', 'success');
      setTab('dashboard');
    } catch (err) {
      console.error(err);
      triggerToast('Failed to update status', 'error');
    }
  };

  // Distribution changes
  const handleUpdateDistribution = async (darId: string, updatedRows: DistributionRow[]) => {
    const parentDar = dars.find(d => d.id === darId);
    if (!parentDar) return;

    const updated: DARForm = {
      ...parentDar,
      distributions: updatedRows
    };

    // Audit logs for print copies or distribution changes
    let auditLogObj: AuditTrail | null = null;
    const isCompletedNow = updatedRows.every(r => r.status === 'distributed');
    const isRecalledNow = updatedRows.every(r => r.status === 'recalled');

    if (isCompletedNow) {
      auditLogObj = {
        id: createUniqueId('log'),
        timestamp: new Date().toISOString(),
        userId: currentUser.id,
        username: currentUser.username,
        role: currentUser.role,
        action: 'Distribution Complete',
        details: `[DAR-${parentDar.darNo}] ดำเนินการจัดส่งเอกสารควบคุมไปยังหน่วยงานควบคุมครบถ้วน`,
        ipAddress: '127.0.0.1'
      };
    } else if (isRecalledNow) {
      auditLogObj = {
        id: createUniqueId('log'),
        timestamp: new Date().toISOString(),
        userId: currentUser.id,
        username: currentUser.username,
        role: currentUser.role,
        action: 'Recall Complete',
        details: `[DAR-${parentDar.darNo}] ดำเนินการเรียกเก็บสำเนาควบคุมและทำลายเสร็จสิ้นเพื่อทำลายเอกสารเก่า`,
        ipAddress: '127.0.0.1'
      };
    }

    try {
      setDars(upsertLocalDar(updated, dars));
      if (auditLogObj) {
        setAudits(appendLocalAudit(auditLogObj, audits));
      }

      if (firebaseUser) {
        await updateDarDistributionsInFirestore(parentDar, updatedRows, firebaseUser.uid);
        if (auditLogObj) {
          await recordAuditEvent(auditLogObj);
        }
        const isAdminAccount = isBootstrapAdminEmail(firebaseUser.email) || currentUser.role === 'Admin';
        const fbAudits = await loadAuditLogsFromFirestore(firebaseUser.uid, currentUser.role, isAdminAccount);
        setAudits(ensureUniqueItemIds(fbAudits));
      } else {
        if (auditLogObj) {
          await safeApiFetchJson('/api/audits', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(auditLogObj)
          });
        }
        const res = await safeApiFetchJson<AuditTrail[]>('/api/audits');
        if (res.ok && Array.isArray(res.data)) {
          const cleaned = ensureUniqueItemIds(res.data);
          saveLocalAudits(cleaned);
          setAudits(cleaned);
        }
      }

      await safeApiFetchJson('/api/dars', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updated)
      });

      triggerToast(lang === 'TH' ? 'บันทึกประวัติการแจกจ่าย/เรียกคืนสำเนาลงฐานระบบเรียบร้อย!' : 'Receipt signed and recorded.', 'success');
    } catch (err) {
      console.error(err);
    }
  };

  // User management update
  const handleUpdateUser = async (updatedUser: User) => {
    if (updatedUser.signatureUrl) {
      saveRememberedSignature(updatedUser, updatedUser.signatureUrl);
    }
    const hydratedUpdated = hydrateUserWithRememberedSignature(updatedUser);
    const updatedUsers = sanitizeAndHydrateUsers(
      upsertLocalUser(hydratedUpdated, allUsers)
    );
    saveLocalUsers(updatedUsers);
    setAllUsers(updatedUsers);
    if (hydratedUpdated.id === currentUser.id) {
      setCurrentUser(hydratedUpdated);
    }
    if (firebaseUser) {
      try {
        await saveUserProfileToFirestore(hydratedUpdated);
      } catch (err) {
        console.error('Failed to sync user to Firestore:', err);
      }
    }
    await safeApiFetchJson('/api/users', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(hydratedUpdated)
    });
    triggerToast(lang === 'TH' ? 'ปรับปรุงทะเบียนรายชื่อและบันทึกลายเซ็นลงฐานข้อมูลสำเร็จแล้ว' : 'User updated.', 'success');
  };

  const handleSaveUserSignature = (dataUrl: string) => {
    if (!dataUrl) return;
    handleUpdateUser({
      ...currentUser,
      signatureUrl: dataUrl
    });
  };

  const handleEmailDispatched = async (info: EmailDispatchedPayload) => {
    const sentTimestamp = info.timestamp || new Date().toISOString();
    const darSnapshot = info.darFormSnapshot;

    // Immediately update local/Express DAR state so registration history reflects email send immediately
    if (darSnapshot) {
      const updatedSnapshot: DARForm = {
        ...darSnapshot,
        notifyUserIds: info.notifyUserIds || darSnapshot.notifyUserIds || [],
        lastEmailSentAt: sentTimestamp
      };
      setDars(upsertLocalDar(updatedSnapshot, dars));
      if (activeDarForForm && activeDarForForm.id === updatedSnapshot.id) {
        setActiveDarForForm(updatedSnapshot);
      }
      await safeApiFetchJson('/api/dars', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updatedSnapshot)
      });
    }

    const emailAudit: AuditTrail = {
      id: createUniqueId('log'),
      timestamp: sentTimestamp,
      userId: currentUser.id,
      username: currentUser.username,
      role: currentUser.role,
      action: 'Send Stakeholder Email',
      details: `[${info.darNo}] ส่งจาก ${currentUser.email} ถึง ${info.recipientCount} อีเมล${info.recipients?.length ? ` (${info.recipients.join(', ')})` : ''}`,
      ipAddress: '127.0.0.1'
    };

    let savedToFirebase = false;
    if (firebaseUser) {
      const isAdminAccount = isBootstrapAdminEmail(firebaseUser.email) || currentUser.role === 'Admin';
      const isWorkflowActor = isAdminAccount || isWorkflowRole(currentUser.role);

      if (darSnapshot) {
        savedToFirebase = await saveDarEmailDispatchToFirestore({
          dar: darSnapshot,
          notifyUserIds: info.notifyUserIds || darSnapshot.notifyUserIds || [],
          lastEmailSentAt: sentTimestamp,
          recipients: info.recipients || [],
          senderEmail: currentUser.email,
          actorUid: firebaseUser.uid,
          isAdminUser: isAdminAccount,
          isWorkflowUser: isWorkflowActor
        });
      }

      try {
        await recordAuditEvent(emailAudit);
        const fbAudits = await loadAuditLogsFromFirestore(firebaseUser.uid, currentUser.role, isAdminAccount);
        setAudits(ensureUniqueItemIds(fbAudits));
        savedToFirebase = true;
      } catch (err) {
        console.error(err);
      }
    } else {
      const res = await safeApiFetchJson<AuditTrail[]>('/api/audits');
      if (res.ok && Array.isArray(res.data)) {
        const cleaned = ensureUniqueItemIds(res.data);
        saveLocalAudits(cleaned);
        setAudits(cleaned);
      } else {
        setAudits(appendLocalAudit(emailAudit, audits));
      }
    }

    if (info.mode !== 'smtp' && info.mailtoUrl) {
      setPendingMailtoDraft({
        darNo: info.darNo,
        recipientCount: info.recipientCount,
        mailtoUrl: info.mailtoUrl
      });
    } else if (info.mode === 'smtp') {
      setPendingMailtoDraft(null);
    }

    triggerToast(
      info.mode === 'smtp'
        ? lang === 'TH'
          ? `ส่งอีเมล์จาก ${currentUser.email} (${info.recipientCount} อีเมล)${savedToFirebase ? ' และบันทึกลง Firebase แล้ว' : ' แล้ว'}`
          : `${info.darNo} メール送信完了 (${info.recipientCount}件)${savedToFirebase ? '・Firebase保存完了' : ''}`
        : lang === 'TH'
        ? `ยังไม่ได้ตั้งค่า SMTP บน Netlify — กรุณากดเปิดโปรแกรมอีเมล (Outlook / Mail) เพื่อส่ง ${info.darNo}`
        : `SMTP未設定のためメールアプリから送信してください (${info.darNo})`,
      info.mode === 'smtp' ? 'success' : 'info'
    );
  };

  // Open DAR pre-loaded into Form Screen
  const handleOpenDarInForm = (dar: DARForm) => {
    setActiveDarForForm(dar);
    setTab('dar_form');
    triggerToast(lang === 'TH' ? `โหลดใบคำร้องหมายเลข ${dar.darNo} แล้ว` : `Loaded form ${dar.darNo}`, 'info');
  };

  const handleCreateNewDarBtn = () => {
    setActiveDarForForm(null);
    setTab('dar_form');
  };

  const isUserOnlyScope = currentUser.role === 'User';
  const scopedDars = getVisibleDarsForUser(dars, currentUser);
  const scopedDarIds = new Set(scopedDars.map((d) => d.id));
  const scopedAudits = isUserOnlyScope
    ? audits.filter((a) => a.userId === currentUser.id || a.username === currentUser.username)
    : audits;
  const scopedPrints = isUserOnlyScope
    ? prints.filter((p) => scopedDarIds.has(p.darId))
    : prints;

  // Active pending queue counter for current role
  const pendingQueueCount = scopedDars.filter(d => {
    if (d.status === 'pending_approval' && currentUser.role === 'Approver') return true;
    if (d.status === 'pending_dcc' && currentUser.role === 'DCC') return true;
    if (d.status === 'pending_qmr' && currentUser.role === 'QMR') return true;
    return false;
  }).length;

  const activePageDisplay = () => {
    switch (tab) {
      case 'dashboard':
        return (
          <DashboardView 
            dars={scopedDars} 
            currentUser={currentUser} 
            setTab={setTab} 
            lang={lang} 
            translations={translations}
            audits={scopedAudits}
            onOpenDar={handleOpenDarInForm}
          />
        );
      case 'dar_form':
        return (
          <DarFormView 
            activeDar={activeDarForForm} 
            onSave={handleSaveDar} 
            lang={lang} 
            translations={translations}
            currentUser={currentUser}
            allUsers={allUsers}
            setTab={setTab}
            onEmailDispatched={handleEmailDispatched}
            onSaveUserSignature={handleSaveUserSignature}
          />
        );
      case 'my_requests':
        return (
          <MyRequestsView 
            dars={scopedDars}
            currentUser={currentUser}
            onOpenDar={handleOpenDarInForm}
            lang={lang}
            translations={translations}
            onUpdateStatus={handleUpdateDarStatus}
          />
        );
      case 'profile':
        return (
          <ProfileView 
            currentUser={currentUser}
            onUpdateUser={handleUpdateUser}
            lang={lang}
            translations={translations}
          />
        );
      case 'roles':
        return (
          <RoleManagementView 
            lang={lang}
            translations={translations}
            currentUser={currentUser}
          />
        );
      case 'approval':
        return (
          <ApprovalHub 
            dars={scopedDars} 
            currentUser={currentUser} 
            allUsers={allUsers}
            onOpenDar={handleOpenDarInForm} 
            lang={lang} 
            translations={translations}
            onUpdateStatus={handleUpdateDarStatus}
            onEmailSent={handleEmailDispatched}
          />
        );
      case 'distribution':
      case 'recall':
        return (
          <DistributionAndRecall 
            dars={scopedDars} 
            currentUser={currentUser} 
            allUsers={allUsers}
            lang={lang} 
            translations={translations}
            onUpdateDistribution={handleUpdateDistribution}
            onEmailSent={handleEmailDispatched}
            onSaveUserSignature={handleSaveUserSignature}
          />
        );
      case 'reports':
        return (
          <ReportAndAuditView 
            dars={scopedDars} 
            audits={scopedAudits} 
            prints={scopedPrints} 
            lang={lang} 
            translations={translations}
            activeReportType="reports"
            onOpenDar={handleOpenDarInForm}
          />
        );
      case 'audit_logs':
        return (
          <ReportAndAuditView 
            dars={scopedDars} 
            audits={scopedAudits} 
            prints={scopedPrints} 
            lang={lang} 
            translations={translations}
            activeReportType="audit_logs"
            onOpenDar={handleOpenDarInForm}
          />
        );
      case 'users':
        return (
          <UserManagementView 
            allUsers={allUsers} 
            onUpdateUser={handleUpdateUser} 
            lang={lang} 
            translations={translations}
            currentUser={currentUser}
          />
        );
      case 'settings':
        return (
          <SystemSettingsView 
            currentUser={currentUser} 
            lang={lang} 
            translations={translations} 
          />
        );
      default:
        return <div className="text-center py-20 text-slate-400">404: Tab Not Found</div>;
    }
  };

  const activeUserName = lang === 'TH' ? (currentUser.nameTh || currentUser.name) : (currentUser.nameJp || currentUser.nameEng || currentUser.name || currentUser.username);

  if (!authReady) {
    return (
      <div className="min-h-screen bg-sky-50 flex items-center justify-center font-sans text-slate-700">
        <div className="bg-white border border-sky-200 rounded-2xl px-6 py-5 shadow-sm flex items-center gap-3 text-xs font-bold">
          <Cloud className="w-5 h-5 text-sky-600 animate-bounce" />
          <span>{lang === 'TH' ? 'กำลังเชื่อมต่อ Firebase Cloud Firestore...' : 'Firebase Cloud Firestore に接続中...'}</span>
        </div>
      </div>
    );
  }

  // If the user is unauthenticated or has clicked Sign Out, render the Login/First-password wizard
  if (!isLoggedIn) {
    return (
      <LoginView 
        allUsers={allUsers}
        onLoginSuccess={handleLoginSuccess}
        lang={lang}
        setLang={setLang}
        translations={translations}
      />
    );
  }

  return (
    <div className="flex h-screen bg-sky-50/40 overflow-hidden font-sans text-slate-800 antialiased select-none">
      {/* 1. Sidebar desktop navigation */}
      <div className="hidden lg:block shrink-0">
        <Sidebar
          currentTab={tab}
          setTab={setTab}
          currentUser={currentUser}
          setCurrentUser={handleSetCurrentUser}
          allUsers={allUsers}
          lang={lang}
          setLang={setLang}
          translations={translations}
          pendingChecksCount={pendingQueueCount}
          onLogout={handleLogout}
        />
      </div>

      {/* 2. Responsive mobile sidebar top hamburger */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 bg-slate-900/40 z-45 lg:hidden" onClick={() => setMobileMenuOpen(false)}>
          <div className="w-80 h-full bg-sky-50" onClick={(e) => e.stopPropagation()}>
            <div className="flex justify-end p-4 border-b border-sky-200 bg-white">
              <button onClick={() => setMobileMenuOpen(false)} className="text-slate-700 cursor-pointer">
                <X className="w-6 h-6" />
              </button>
            </div>
            <Sidebar
              currentTab={tab}
              setTab={setTab}
              currentUser={currentUser}
              setCurrentUser={handleSetCurrentUser}
              allUsers={allUsers}
              lang={lang}
              setLang={setLang}
              translations={translations}
              pendingChecksCount={pendingQueueCount}
              onLogout={handleLogout}
            />
          </div>
        </div>
      )}

      {/* 3. Main Workspace Area */}
      <div className="flex-1 flex flex-col h-screen overflow-hidden">
        {/* Top Navbar Header */}
        <header className="bg-white border-b border-sky-200 h-16 shrink-0 px-6 flex items-center justify-between no-print relative z-10 shadow-sm select-none">
          <div className="flex items-center gap-3 text-left">
            <button
              onClick={() => setMobileMenuOpen(true)}
              className="p-1.5 text-slate-600 hover:bg-sky-50 rounded-lg lg:hidden cursor-pointer"
            >
              <Menu className="w-6 h-6" />
            </button>

            <div className="flex items-center gap-2.5">
              <Landmark className="w-5 h-5 text-sky-600 shrink-0" />
              <h1 className="font-extrabold text-slate-900 text-sm md:text-base tracking-tight truncate hidden sm:block">
                {translations[lang].systemTitle}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-3 text-xs">
            {firebaseUser ? (
              <span className="hidden xl:inline-flex items-center gap-1.5 text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-lg font-bold whitespace-nowrap">
                <Cloud className="w-3.5 h-3.5 text-emerald-600" />
                <span>Firebase Synced</span>
              </span>
            ) : (
              <button
                type="button"
                onClick={handleConnectFirebase}
                className="hidden md:inline-flex items-center gap-1.5 bg-white hover:bg-sky-50 text-sky-700 border border-sky-300 font-bold py-1.5 px-3 rounded-xl transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <Cloud className="w-3.5 h-3.5 text-sky-600" />
                <span>{lang === 'TH' ? 'เชื่อมต่อ Firebase (Google)' : 'Firebase接続 (Google)'}</span>
              </button>
            )}

            <span className="hidden md:inline-flex items-center gap-1.5 text-sky-700 font-semibold">
              <ShieldCheck className="w-4 h-4 text-sky-600" />
              <span>{currentUser.role}</span>
            </span>

            <button
              onClick={handleCreateNewDarBtn}
              className="bg-sky-600 hover:bg-sky-700 text-white font-bold py-2 px-4 rounded-xl flex items-center gap-1.5 transition-colors cursor-pointer shadow-sm whitespace-nowrap shrink-0"
            >
              <span>+ {lang === 'TH' ? 'สร้างคำร้อง DAR ใหม่' : '新規DAR申請作成'}</span>
            </button>

            <div className="flex items-center gap-2.5 border-l border-sky-200 pl-4 text-left">
              <div className="w-9 h-9 rounded-xl bg-sky-100 flex items-center justify-center text-sky-800 font-extrabold text-xs border border-sky-200">
                {currentUser.username.substring(0, 3)}
              </div>
              <div className="text-left hidden sm:block">
                <div className="font-bold text-slate-900 leading-none">{activeUserName}</div>
                <div className="text-[11px] text-slate-500 font-mono mt-0.5">
                  {currentUser.email}
                </div>
              </div>
            </div>
          </div>
        </header>

        {/* Actionable Render Content Body */}
        <main className="flex-1 overflow-y-auto p-6 md:p-8 space-y-6 scrollbar-thin print:p-0 bg-sky-50/40">
          {pendingMailtoDraft && (
            <div className="bg-amber-50 border border-amber-300 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 no-print shadow-sm">
              <div className="flex items-start gap-2.5 text-xs text-amber-950">
                <Mail className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                <div>
                  <div className="font-bold">
                    {lang === 'TH'
                      ? `แจ้งเตือน ${pendingMailtoDraft.darNo}: เซิร์ฟเวอร์นี้ (Netlify) ยังไม่ได้ตั้งค่า SMTP สำหรับส่งอีเมลอัตโนมัติ`
                      : `${pendingMailtoDraft.darNo}: SMTP is not configured on this host yet`}
                  </div>
                  <div className="text-[11px] text-amber-800 mt-0.5">
                    {lang === 'TH'
                      ? `กดปุ่มด้านขวาเพื่อเปิดโปรแกรมอีเมล (Outlook / Mail) ส่งถึงผู้เกี่ยวข้อง ${pendingMailtoDraft.recipientCount} อีเมลได้ทันที หรือตั้งค่า SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS ใน Netlify`
                      : `Click to open your email app (${pendingMailtoDraft.recipientCount} recipients), or set SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS in Netlify.`}
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <a
                  href={pendingMailtoDraft.mailtoUrl}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold rounded-xl transition-colors whitespace-nowrap"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  <span>{lang === 'TH' ? 'เปิด Outlook / Mail เพื่อส่ง' : 'Open Email App'}</span>
                </a>
                <button
                  type="button"
                  onClick={() => setPendingMailtoDraft(null)}
                  className="p-2 text-amber-700 hover:bg-amber-100 rounded-xl transition-colors cursor-pointer"
                  aria-label="Dismiss email notice"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}
          {firebaseUser && dars.length === 0 && (
            <div className="bg-white border border-sky-200 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 no-print shadow-sm">
              <div className="flex items-center gap-2.5 text-xs text-slate-700">
                <UploadCloud className="w-4 h-4 text-sky-600 shrink-0" />
                <span>
                  {lang === 'TH'
                    ? 'ฐานข้อมูล Cloud Firestore ยังไม่มีรายการ DAR เริ่มต้น ท่านสามารถนำเข้าข้อมูลตัวอย่างหรือกดสร้างคำร้องใหม่ได้ทันที'
                    : 'Cloud Firestoreに初期DARデータがまだありません。サンプルデータをインポートするか新規申請を作成できます。'}
                </span>
              </div>
              <button
                type="button"
                disabled={isSeedingFirebase}
                onClick={handleSeedSampleDars}
                className="px-3.5 py-2 bg-sky-600 hover:bg-sky-700 disabled:opacity-50 text-white text-xs font-bold rounded-xl transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                {isSeedingFirebase
                  ? lang === 'TH'
                    ? 'กำลังนำเข้า...'
                    : 'インポート中...'
                  : lang === 'TH'
                  ? 'นำเข้าข้อมูลตัวอย่าง DAR ขึ้น Firebase'
                  : 'サンプルDARをFirebaseへ同期'}
              </button>
            </div>
          )}
          {activePageDisplay()}
        </main>
      </div>

      {/* 4. Action Toast Notifications */}
      {toast && (
        <div
          className={`fixed bottom-6 right-6 p-4 rounded-2xl shadow-lg border flex items-center gap-2.5 z-50 no-print ${
            toast.type === 'success'
              ? 'bg-sky-900 text-white border-sky-700'
              : toast.type === 'error'
              ? 'bg-rose-900 text-rose-100 border-rose-700'
              : 'bg-white text-sky-900 border-sky-200'
          }`}
        >
          <span className="text-xs font-bold leading-none">{toast.message}</span>
        </div>
      )}
    </div>
  );
}
