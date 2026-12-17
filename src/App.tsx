import React, { useState, useEffect } from 'react';
import { translations } from './translations';
import { MOCK_USERS, INITIAL_DARS, INITIAL_AUDITS, INITIAL_PRINTS } from './data/mockData';
import { DARForm, User, AuditTrail, PrintLog, DARStatus, DistributionRow } from './types/dar';

// Import components
import Sidebar from './components/Sidebar';
import DashboardView from './components/DashboardView';
import DarFormView from './components/DarFormView';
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

import { Menu, X, Landmark, ShieldCheck, User as UserIcon, LogOut } from 'lucide-react';

export default function App() {
  // Global States
  const [lang, setLang] = useState<'TH' | 'JP'>('TH');
  const [tab, setTab] = useState<string>('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Authentication & session flow states
  const [isLoggedIn, setIsLoggedIn] = useState<boolean>(() => {
    // Session persistent to avoid reloading hassle, default is true so preview works out of the box
    return localStorage.getItem('sumino_is_logged_in') !== 'false';
  });

  // DB States
  const [allUsers, setAllUsers] = useState<User[]>(MOCK_USERS);
  const [currentUser, setCurrentUser] = useState<User>(MOCK_USERS[0]); // Default to somchai.s 
  const [dars, setDars] = useState<DARForm[]>(INITIAL_DARS);
  const [audits, setAudits] = useState<AuditTrail[]>(INITIAL_AUDITS);
  const [prints, setPrints] = useState<PrintLog[]>(INITIAL_PRINTS);
  
  // Selected active loaded DAR
  const [activeDarForForm, setActiveDarForForm] = useState<DARForm | null>(null);

  // UI Toast state
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'info' | 'error' } | null>(null);

  const triggerToast = (msg: string, type: 'success' | 'info' | 'error' = 'success') => {
    setToast({ message: msg, type });
    setTimeout(() => {
      setToast(null);
    }, 4500);
  };

  // Fetch data on init from Express API
  useEffect(() => {
    fetch('/api/users')
      .then(res => res.ok ? res.json() : MOCK_USERS)
      .then(data => {
        setAllUsers(data);
        // Bind to active local storage role memory if set
        const saved = localStorage.getItem('sumino_active_user');
        if (saved) {
          const found = data.find((u: User) => u.id === saved);
          if (found) setCurrentUser(found);
        } else {
          // Defaults to findingWiraya (DCC) or somchai
          const def = data.find((x: User) => x.id === 'sat0396') || data[0] || MOCK_USERS[0];
          setCurrentUser(def);
        }
      })
      .catch(() => {
        setAllUsers(MOCK_USERS);
      });

    fetch('/api/dars')
      .then(res => res.ok ? res.json() : INITIAL_DARS)
      .then(data => setDars(data))
      .catch(() => setDars(INITIAL_DARS));

    fetch('/api/audits')
      .then(res => res.ok ? res.json() : INITIAL_AUDITS)
      .then(data => setAudits(data))
      .catch(() => setAudits(INITIAL_AUDITS));

    fetch('/api/prints')
      .then(res => res.ok ? res.json() : INITIAL_PRINTS)
      .then(data => setPrints(data))
      .catch(() => setPrints(INITIAL_PRINTS));
  }, []);

  // Update active user memory
  const handleSetCurrentUser = (u: User) => {
    setCurrentUser(u);
    localStorage.setItem('sumino_active_user', u.id);
    localStorage.setItem('sumino_is_logged_in', 'true');
    triggerToast(lang === 'TH' ? `สลับขอบเขตผู้ถือสิทธิ์เป็นคุณ ${u.nameTh || u.name}` : `Swapped active role identity to @${u.username}`, 'info');
  };

  const handleLoginSuccess = (u: User) => {
    setCurrentUser(u);
    setIsLoggedIn(true);
    localStorage.setItem('sumino_active_user', u.id);
    localStorage.setItem('sumino_is_logged_in', 'true');
    setTab('dashboard');
    triggerToast(lang === 'TH' ? `ลงชื่อเข้าใช้งานสำเร็จ คุณ ${u.nameTh || u.name}` : `Successfully logged in as ${u.nameEng || u.username}`, 'success');
  };

  const handleLogout = () => {
    setIsLoggedIn(false);
    localStorage.setItem('sumino_is_logged_in', 'false');
    triggerToast(lang === 'TH' ? 'ออกจากระบบสำหรับผู้ใช้งานเรียบร้อย' : 'Signed out from session console.', 'info');
  };

  // Save/Update DAR entry
  const handleSaveDar = (updatedForm: DARForm) => {
    fetch('/api/dars', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updatedForm)
    })
      .then(res => res.json())
      .then((resData) => {
        // Optimistic refresh
        setDars(prev => {
          const idx = prev.findIndex(x => x.id === updatedForm.id);
          if (idx !== -1) {
            const copy = [...prev];
            copy[idx] = updatedForm;
            return copy;
          }
          return [updatedForm, ...prev];
        });
        
        // Re-query database audits
        return fetch('/api/audits');
      })
      .then(res => res.ok ? res.json() : audits)
      .then(data => setAudits(data))
      .then(() => {
        triggerToast(lang === 'TH' ? 'บันทึกคำขอรับดำเนินการ DAR ลงฐานหลักสำเร็จ!' : 'DAR document action request saved successfully!', 'success');
        setTab('dashboard');
      })
      .catch(err => {
        console.error(err);
        triggerToast('Operation failed', 'error');
      });
  };

  // Workflow Action state modifier (DCC approvals / QMR approvals / Department reviews)
  const handleUpdateDarStatus = (darId: string, newStatus: DARStatus, comment?: string) => {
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
      id: 'log_' + Date.now(),
      timestamp: new Date().toISOString(),
      userId: currentUser.id,
      username: currentUser.username,
      role: currentUser.role,
      action: logAction,
      details: `[DAR-${originalDar.darNo || 'TEMP'}] ${logDetail}`,
      ipAddress: '127.0.0.1'
    };

    fetch('/api/dars', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updated)
    })
      .then(() => {
        setDars(prev => prev.map(x => x.id === darId ? updated : x));
        return fetch('/api/audits', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(auditRecord)
        });
      })
      .then(() => fetch('/api/audits'))
      .then(res => res.ok ? res.json() : audits)
      .then(data => setAudits(data))
      .then(() => {
        triggerToast(lang === 'TH' ? 'ประมวลผลอนุมัติและปรับสถานะขั้นตอนเรียบร้อย!' : 'Workflow state finalized.', 'success');
        setTab('dashboard');
      })
      .catch(err => {
        console.error(err);
        triggerToast('Failed to update status', 'error');
      });
  };

  // Distribution changes
  const handleUpdateDistribution = (darId: string, updatedRows: DistributionRow[]) => {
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
        id: 'log_' + Date.now(),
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
        id: 'log_' + Date.now(),
        timestamp: new Date().toISOString(),
        userId: currentUser.id,
        username: currentUser.username,
        role: currentUser.role,
        action: 'Recall Complete',
        details: `[DAR-${parentDar.darNo}] ดำเนินการเรียกเก็บสำเนาควบคุมและทำลายเสร็จสิ้นเพื่อทำลายเอกสารเก่า`,
        ipAddress: '127.0.0.1'
      };
    }

    fetch('/api/dars', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updated)
    })
      .then(() => {
        setDars(prev => prev.map(x => x.id === darId ? updated : x));
        if (auditLogObj) {
          return fetch('/api/audits', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(auditLogObj)
          });
        }
      })
      .then(() => fetch('/api/audits'))
      .then(res => res.ok ? res.json() : audits)
      .then(data => setAudits(data))
      .then(() => {
        triggerToast(lang === 'TH' ? 'บันทึกประวัติการแจกจ่าย/เรียกคืนสำเนาลงฐานระบบเรียบร้อย!' : 'Receipt signed and recorded.', 'success');
      })
      .catch(err => console.error(err));
  };

  // User management update
  const handleUpdateUser = (updatedUser: User) => {
    const updatedUsers = allUsers.map(u => u.id === updatedUser.id ? updatedUser : u);
    setAllUsers(updatedUsers);
    if (updatedUser.id === currentUser.id) {
      setCurrentUser(updatedUser);
    }
    fetch('/api/users', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updatedUser)
    }).catch(err => console.error(err));
    triggerToast(lang === 'TH' ? 'ปรับปรุงทะเบียนรายชื่อลง Database สำเร็จแล้ว' : 'User updated.', 'success');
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

  // Active pending queue counter for current role
  const pendingQueueCount = dars.filter(d => {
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
            dars={dars} 
            currentUser={currentUser} 
            setTab={setTab} 
            lang={lang} 
            translations={translations}
            audits={audits}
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
          />
        );
      case 'my_requests':
        return (
          <MyRequestsView 
            dars={dars}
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
            dars={dars} 
            currentUser={currentUser} 
            onOpenDar={handleOpenDarInForm} 
            lang={lang} 
            translations={translations}
            onUpdateStatus={handleUpdateDarStatus}
          />
        );
      case 'distribution':
      case 'recall':
        return (
          <DistributionAndRecall 
            dars={dars} 
            currentUser={currentUser} 
            lang={lang} 
            translations={translations}
            onUpdateDistribution={handleUpdateDistribution}
          />
        );
      case 'reports':
        return (
          <ReportAndAuditView 
            dars={dars} 
            audits={audits} 
            prints={prints} 
            lang={lang} 
            translations={translations}
            activeReportType="reports"
          />
        );
      case 'audit_logs':
        return (
          <ReportAndAuditView 
            dars={dars} 
            audits={audits} 
            prints={prints} 
            lang={lang} 
            translations={translations}
            activeReportType="audit_logs"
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

  const activeUserName = lang === 'TH' ? (currentUser.nameTh || currentUser.name) : lang === 'EN' ? (currentUser.nameEng || currentUser.username) : (currentUser.nameJp || currentUser.name || currentUser.username);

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
    <div className="flex h-screen bg-slate-50 overflow-hidden font-sans text-slate-800 antialiased select-none">
      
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
        <div className="fixed inset-0 bg-slate-900/60 z-45 lg:hidden animate-fade-in" onClick={() => setMobileMenuOpen(false)}>
          <div className="w-80 h-full bg-slate-900" onClick={(e) => e.stopPropagation()}>
            <div className="flex justify-end p-4 border-b border-slate-800">
              <button onClick={() => setMobileMenuOpen(false)} className="text-white cursor-pointer">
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
        <header className="bg-white border-b border-slate-200 h-16 shrink-0 px-6 flex items-center justify-between no-print relative z-10 shadow-sm select-none">
          <div className="flex items-center gap-3 text-left">
            <button 
              onClick={() => setMobileMenuOpen(true)}
              className="p-1 text-slate-600 hover:bg-slate-100 rounded-lg lg:hidden cursor-pointer"
            >
              <Menu className="w-6 h-6" />
            </button>
            
            <div className="flex items-center gap-2">
              <Landmark className="w-5 h-5 text-blue-900" />
              <h1 className="font-extrabold text-[#0f172a] text-sm md:text-base tracking-tight truncate hidden sm:block">
                {translations[lang].systemTitle}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-4 text-xs">
            {/* Quick Stats Header indicator */}
            <div className="hidden md:flex items-center gap-1.5 bg-sky-50 border border-sky-100 px-3 py-1 rounded-full text-blue-800 font-extrabold shadow-sm">
              <ShieldCheck className="w-3.5 h-3.5 text-blue-600" />
              <span>{currentUser.role} Active Scope</span>
            </div>

            {/* Quick Action Button */}
            <button
               onClick={handleCreateNewDarBtn}
               className="bg-[#0f172a] hover:bg-slate-800 text-white font-bold py-2 px-3.5 rounded-xl flex items-center gap-1.5 transition-all cursor-pointer shadow-md"
            >
              <span>+ {lang === 'TH' ? 'สร้างคำร้อง DARใหม่' : 'Create DAR Form'}</span>
            </button>

            {/* Active user status badge */}
            <div className="flex items-center gap-2.5 border-l border-slate-200 pl-4 text-left">
              <div className="w-9 h-9 rounded-xl bg-orange-100 flex items-center justify-center text-slate-800 font-extrabold text-sm border border-orange-200">
                {currentUser.username.substring(0, 3)}
              </div>
              <div className="text-left hidden sm:block">
                <div className="font-extrabold text-slate-900 leading-none">
                  {activeUserName}
                </div>
                <div className="text-[10px] text-slate-400 font-mono mt-0.5">
                  {currentUser.role} ID: {currentUser.username}
                </div>
              </div>
            </div>
          </div>
        </header>

        {/* Actionable Render Content Body */}
        <main className="flex-1 overflow-y-auto p-6 md:p-8 space-y-6 scrollbar-thin print:p-0 bg-slate-50">
          {activePageDisplay()}
        </main>
      </div>

      {/* 4. Action Toast Notifications */}
      {toast && (
        <div className={`fixed bottom-6 right-6 p-4 rounded-2xl shadow-xl border flex items-center gap-2.5 z-50 animate-bounce no-print ${
          toast.type === 'success' ? 'bg-slate-950 text-white border-slate-800' :
          toast.type === 'error' ? 'bg-rose-950 text-rose-300 border-rose-800' :
          'bg-indigo-950 text-indigo-300 border-indigo-900'
        }`}>
          <div className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse shrink-0" />
          <span className="text-xs font-bold leading-none">{toast.message}</span>
        </div>
      )}
    </div>
  );
}
