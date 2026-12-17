import React from 'react';
import { 
  LayoutDashboard, 
  FileText, 
  CheckSquare, 
  Share2, 
  RotateCcw, 
  History, 
  Users, 
  Settings, 
  Globe, 
  ShieldAlert,
  Sliders,
  FileSpreadsheet,
  ChevronsUpDown,
  BookOpen,
  User as UserIcon,
  LogOut,
  ShieldCheck,
  ClipboardList
} from 'lucide-react';
import { User, UserRole } from '../types/dar';

interface SidebarProps {
  currentTab: string;
  setTab: (tab: string) => void;
  currentUser: User;
  setCurrentUser: (user: User) => void;
  allUsers: User[];
  lang: 'TH' | 'JP';
  setLang: (lang: 'TH' | 'JP') => void;
  translations: any;
  pendingChecksCount: number;
  onLogout?: () => void;
}

export default function Sidebar({
  currentTab,
  setTab,
  currentUser,
  setCurrentUser,
  allUsers,
  lang,
  setLang,
  translations,
  pendingChecksCount,
  onLogout
}: SidebarProps) {
  const t = translations[lang];

  // Dynamic Label for the core Review/Approval button depending on the current role
  const getApprovalLabel = () => {
    switch (currentUser.role) {
      case 'DCC':
        return t.dccPanel || 'DCC Core Panel';
      case 'QMR':
        return t.qmrPanel || 'QMR Final Queue';
      case 'Approver':
        return t.pendingApproval || 'Approval Queue';
      default:
        return t.pendingApproval || 'Review Queue';
    }
  };

  // Define structured navigation item groups for clean division of labor (satisfying 14 screens)
  const navigationGroups = [
    {
      groupName: lang === 'TH' ? 'หน้าหลักด้านข้อมูล' : lang === 'JP' ? 'メイン情報' : 'Main Desk',
      items: [
        { id: 'dashboard', name: t.dashboard, icon: LayoutDashboard },
        { id: 'dar_form', name: t.darForm, icon: FileText },
        { id: 'my_requests', name: t.myRequests || 'My Requests', icon: ClipboardList },
        { id: 'profile', name: t.myProfile || 'My Profile', icon: UserIcon },
      ]
    },
    {
      groupName: lang === 'TH' ? 'งานตรวจสอบอนุมัติ' : lang === 'JP' ? '承認プロセス' : 'Workflow Pipelines',
      items: [
        { id: 'approval', name: getApprovalLabel(), icon: CheckSquare, badge: pendingChecksCount },
      ]
    },
    {
      groupName: lang === 'TH' ? 'จัดเก็บเรียกคืน (DCC/QMR)' : lang === 'JP' ? '配布・回収管理' : 'Controlled Distribution',
      roleRestrict: ['DCC', 'QMR', 'Admin'] as UserRole[],
      items: [
        { id: 'distribution', name: t.distributionPage, icon: Share2 },
        { id: 'recall', name: t.recallPage, icon: RotateCcw },
      ]
    },
    {
      groupName: lang === 'TH' ? 'รายงานและประวัติระบบ' : lang === 'JP' ? 'システム履歴' : 'System Logs & Reports',
      roleRestrict: ['DCC', 'QMR', 'Admin'] as UserRole[],
      items: [
        { id: 'reports', name: t.reports, icon: FileSpreadsheet },
        { id: 'audit_logs', name: t.auditLogs, icon: History },
      ]
    },
    {
      groupName: lang === 'TH' ? 'การตั้งค่าและบทบาท' : lang === 'JP' ? 'システム権限設定' : 'Role Rules & Users',
      roleRestrict: ['Admin'] as UserRole[],
      items: [
        { id: 'users', name: t.userManagement, icon: Users },
        { id: 'roles', name: t.roleManagement || 'Role Mapping Matrix', icon: Sliders },
      ]
    },
    {
      groupName: lang === 'TH' ? 'เครื่องมือองค์กร' : lang === 'JP' ? '企業設定' : 'Others',
      items: [
        { id: 'settings', name: t.settings, icon: Settings },
      ]
    }
  ];

  const handleUserChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const selected = allUsers.find(u => u.id === e.target.value);
    if (selected) {
      setCurrentUser(selected);
      // Fire an audit trigger event
      const logEvent = {
        id: 'log_' + Date.now(),
        timestamp: new Date().toISOString(),
        userId: selected.id,
        username: selected.username,
        role: selected.role,
        action: 'Switch Role Identity',
        details: `เปลี่ยนผู้ใช้งานเป็น ${selected.name} เพื่อทดสอบระบบด้วยบทบาท ${selected.role}`,
        ipAddress: '127.0.0.1'
      };
      fetch('/api/audits', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(logEvent)
      }).catch(err => console.error(err));
    }
  };

  const currentName = lang === 'TH' ? (currentUser.nameTh || currentUser.name) : (currentUser.nameJp || currentUser.nameEng || currentUser.name);

  return (
    <aside className="w-80 bg-slate-900 text-slate-100 flex flex-col h-screen sticky top-0 shrink-0 border-r border-slate-800 z-30 transition-all select-none">
      
      {/* Brand Header */}
      <div className="p-5 border-b border-slate-800 flex flex-col gap-1.5 bg-slate-950/40">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 bg-white p-1 rounded-lg flex items-center justify-center shrink-0 border border-slate-700 shadow-md">
            <img 
               src="https://lh3.googleusercontent.com/d/1X6luiQjo_b3hIDTbldt0VPvOQWdwxtpO" 
               alt="SUMINO Logo" 
               className="max-h-full max-w-full object-contain"
               referrerPolicy="no-referrer"
            />
          </div>
          <div className="min-w-0">
            <h1 className="font-extrabold text-sm tracking-wide text-white leading-tight">SUMINO AAPICO</h1>
            <p className="text-[9px] text-slate-400 font-semibold tracking-wider leading-snug truncate">QMS Document Support</p>
          </div>
        </div>
      </div>

      {/* Dynamic Language bar switcher */}
      <div className="px-6 py-3 bg-slate-950/20 border-b border-slate-800/60 flex items-center justify-between text-xs text-slate-400">
        <label className="flex items-center gap-1.5">
          <Globe className="w-3.5 h-3.5 text-blue-400" />
          <span>{t.languageLabel}</span>
        </label>
        <div className="flex bg-slate-800 rounded-md p-0.5 font-medium overflow-hidden">
          {(['TH', 'JP'] as const).map((curr) => (
            <button
               key={curr}
               onClick={() => setLang(curr)}
               className={`px-2.5 py-1 rounded-sm text-[10px] transition-all cursor-pointer ${lang === curr ? 'bg-blue-600 text-white font-semibold shadow-sm' : 'hover:text-white'}`}
            >
              {curr === 'TH' ? 'ไทย' : '日本語'}
            </button>
          ))}
        </div>
      </div>

      {/* Grouped Navigation list view */}
      <nav className="flex-1 overflow-y-auto px-4 py-5 space-y-4 scrollbar-thin scrollbar-thumb-slate-800">
        {navigationGroups.map((group, groupIdx) => {
          // If roleRestrict array is set, check if currentUser role is allowed to see this section
          if (group.roleRestrict && !group.roleRestrict.includes(currentUser.role)) {
            return null;
          }

          return (
            <div key={groupIdx} className="space-y-1">
              <span className="text-[10px] font-extrabold text-slate-500 uppercase tracking-widest pl-3 select-none">
                {group.groupName}
              </span>
              
              <div className="space-y-0.5">
                {group.items.map((item) => {
                  const Icon = item.icon;
                  const isActive = currentTab === item.id;
                  return (
                    <button
                      key={item.id}
                      onClick={() => setTab(item.id)}
                      className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold transition-all group relative cursor-pointer ${
                        isActive 
                          ? 'bg-blue-600/10 text-blue-400 border-l-4 border-blue-500 pl-2 bg-slate-950/40' 
                          : 'text-slate-400 hover:text-white hover:bg-slate-800/40'
                      }`}
                    >
                      <div className="flex items-center gap-2.5">
                        <Icon className={`w-3.5 h-3.5 transition-colors ${isActive ? 'text-blue-400' : 'text-slate-400 group-hover:text-slate-300'}`} />
                        <span>{item.name}</span>
                      </div>
                      
                      {item.badge !== undefined && item.badge > 0 && (
                        <span className="bg-rose-500 text-white text-[9px] font-black px-1.5 py-0.5 rounded-full select-none">
                          {item.badge}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </nav>

      {/* Simulator Switcher and Sign Out Panel */}
      <div className="p-4 border-t border-slate-800 bg-slate-950/40 space-y-3 shrink-0">
        
        {/* Swapper segment */}
        <div className="p-3 bg-slate-800/80 rounded-xl border border-slate-700/60 flex flex-col gap-2 shadow-inner">
          <div className="flex items-center gap-2 justify-between">
            <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest leading-none select-none">
              {lang === 'TH' ? 'ทดสอบย้ายบทบาท (RBAC Swapper):' : 'Active Persona:'}
            </span>
          </div>
          
          <div className="relative">
            <select
              value={currentUser.id}
              onChange={handleUserChange}
              className="w-full bg-slate-900 text-slate-100 text-[11px] rounded-lg px-2.5 py-1.5 border border-slate-700 focus:outline-none focus:ring-1 focus:ring-blue-500 appearance-none font-semibold cursor-pointer"
            >
              {allUsers.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.username} - {lang === 'TH' ? (u.nameTh || u.name) : (u.nameEng || u.name)} ({u.role})
                </option>
              ))}
            </select>
            <ChevronsUpDown className="w-3 h-3 text-slate-400 absolute right-2 top-2 pointer-events-none" />
          </div>

          <div className="flex justify-between items-center mt-1 text-[10px] text-slate-300">
            <div className="flex items-center gap-1.5">
              <span className={`w-1.5 h-1.5 rounded-full ${currentUser.role === 'Admin' ? 'bg-amber-400' : currentUser.role === 'QMR' ? 'bg-rose-500' : currentUser.role === 'DCC' ? 'bg-emerald-500' : 'bg-blue-400'} animate-pulse`} />
              <div className="font-bold truncate max-w-[150px]">{currentUser.role} ID: {currentUser.username}</div>
            </div>
            {onLogout && (
              <button 
                onClick={onLogout}
                className="text-rose-400 hover:text-rose-300 transition-colors font-extrabold flex items-center gap-0.5 cursor-pointer bg-rose-500/10 hover:bg-rose-500/20 px-2 py-0.5 rounded"
              >
                <LogOut className="w-2.5 h-2.5" />
                <span>Sign Out</span>
              </button>
            )}
          </div>
        </div>

        {/* Corporate standards notation */}
        <div className="flex items-center gap-2 text-[9px] text-slate-500 px-1 leading-normal select-none">
          <BookOpen className="w-3 h-3 text-slate-600 shrink-0" />
          <span>
            SUMINO-AAPICO Auto Quality Control. ISO 9001 Approved System.
          </span>
        </div>

      </div>
    </aside>
  );
}
