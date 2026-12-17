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
  Sliders,
  FileSpreadsheet,
  ChevronsUpDown,
  BookOpen,
  User as UserIcon,
  LogOut,
  ClipboardList
} from 'lucide-react';
import { User, UserRole } from '../types/dar';
import { recordAuditEvent } from '../services/firebaseService';
import { hasValidEmployeeEmail } from '../utils/signatureStorage';
import { createUniqueId } from '../utils/uniqueId';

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

  const navigationGroups = [
    {
      groupName: lang === 'TH' ? 'หน้าหลักด้านข้อมูล' : 'メイン情報',
      items: [
        { id: 'dashboard', name: t.dashboard, icon: LayoutDashboard },
        { id: 'dar_form', name: t.darForm, icon: FileText },
        { id: 'my_requests', name: t.myRequests || 'My Requests', icon: ClipboardList },
        { id: 'profile', name: t.myProfile || 'My Profile', icon: UserIcon }
      ]
    },
    {
      groupName: lang === 'TH' ? 'งานตรวจสอบอนุมัติ' : '承認プロセス',
      items: [
        { id: 'approval', name: getApprovalLabel(), icon: CheckSquare, badge: pendingChecksCount }
      ]
    },
    {
      groupName: lang === 'TH' ? 'จัดเก็บเรียกคืน (DCC/QMR)' : '配布・回収管理',
      roleRestrict: ['DCC', 'QMR', 'Admin'] as UserRole[],
      items: [
        { id: 'distribution', name: t.distributionPage, icon: Share2 },
        { id: 'recall', name: t.recallPage, icon: RotateCcw }
      ]
    },
    {
      groupName: lang === 'TH' ? 'รายงานและประวัติระบบ' : 'システム履歴',
      roleRestrict: ['DCC', 'QMR', 'Admin'] as UserRole[],
      items: [
        { id: 'reports', name: t.reports, icon: FileSpreadsheet },
        { id: 'audit_logs', name: t.auditLogs, icon: History }
      ]
    },
    {
      groupName: lang === 'TH' ? 'การตั้งค่าและบทบาท' : 'システム権限設定',
      roleRestrict: ['Admin'] as UserRole[],
      items: [
        { id: 'users', name: t.userManagement, icon: Users },
        { id: 'roles', name: t.roleManagement || 'Role Mapping Matrix', icon: Sliders }
      ]
    },
    {
      groupName: lang === 'TH' ? 'เครื่องมือองค์กร' : '企業設定',
      items: [{ id: 'settings', name: t.settings, icon: Settings }]
    }
  ];

  const handleUserChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const selected = allUsers.find(u => u.id === e.target.value);
    if (selected) {
      setCurrentUser(selected);
      const logEvent = {
        id: createUniqueId('log'),
        timestamp: new Date().toISOString(),
        userId: selected.id,
        username: selected.username,
        role: selected.role,
        action: 'Switch Role Identity',
        details: `เปลี่ยนผู้ใช้งานเป็น ${selected.name} (${selected.email}) บทบาท ${selected.role}`,
        ipAddress: '127.0.0.1'
      };
      recordAuditEvent(logEvent).catch(err => console.error(err));
    }
  };

  return (
    <aside className="w-80 bg-gradient-to-b from-sky-50 to-blue-50/80 text-slate-800 flex flex-col h-screen sticky top-0 shrink-0 border-r border-sky-200 z-30 transition-all select-none">
      {/* Brand Header */}
      <div className="p-5 border-b border-sky-200 flex flex-col gap-1.5 bg-white/80">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 bg-white p-1 rounded-xl flex items-center justify-center shrink-0 border border-sky-200 shadow-sm">
            <img
              src="https://lh3.googleusercontent.com/d/1X6luiQjo_b3hIDTbldt0VPvOQWdwxtpO"
              alt="SUMINO Logo"
              className="max-h-full max-w-full object-contain"
              referrerPolicy="no-referrer"
            />
          </div>
          <div className="min-w-0">
            <h1 className="font-extrabold text-sm tracking-wide text-slate-900 leading-tight whitespace-nowrap">
              SUMINO AAPICO
            </h1>
            <p className="text-[11px] text-sky-700 font-semibold leading-snug truncate">
              QMS Document Support
            </p>
          </div>
        </div>
      </div>

      {/* Language switcher */}
      <div className="px-5 py-3 bg-sky-100/50 border-b border-sky-200 flex items-center justify-between text-xs text-slate-600">
        <label className="flex items-center gap-1.5 font-medium">
          <Globe className="w-3.5 h-3.5 text-sky-600" />
          <span>{t.languageLabel}</span>
        </label>
        <div className="flex bg-white border border-sky-200 rounded-lg p-0.5 font-medium overflow-hidden">
          {(['TH', 'JP'] as const).map((curr) => (
            <button
              key={curr}
              onClick={() => setLang(curr)}
              className={`px-2.5 py-1 rounded-md text-[11px] transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                lang === curr ? 'bg-sky-600 text-white font-semibold' : 'text-slate-600 hover:text-sky-700'
              }`}
            >
              {curr === 'TH' ? 'ไทย' : '日本語'}
            </button>
          ))}
        </div>
      </div>

      {/* Grouped Navigation list */}
      <nav className="flex-1 overflow-y-auto px-4 py-5 space-y-4">
        {navigationGroups.map((group, groupIdx) => {
          if (group.roleRestrict && !group.roleRestrict.includes(currentUser.role)) {
            return null;
          }

          return (
            <div key={groupIdx} className="space-y-1">
              <span className="text-[11px] font-bold text-sky-800/70 pl-3 select-none block">
                {group.groupName}
              </span>

              <div className="space-y-1">
                {group.items.map((item) => {
                  const Icon = item.icon;
                  const isActive = currentTab === item.id;
                  return (
                    <button
                      key={item.id}
                      onClick={() => setTab(item.id)}
                      className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold transition-colors group cursor-pointer ${
                        isActive
                          ? 'bg-sky-600 text-white shadow-sm'
                          : 'text-slate-700 hover:text-sky-900 hover:bg-sky-100/80'
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <Icon
                          className={`w-4 h-4 shrink-0 transition-colors ${
                            isActive ? 'text-white' : 'text-sky-600 group-hover:text-sky-700'
                          }`}
                        />
                        <span className="truncate">{item.name}</span>
                      </div>

                      {item.badge !== undefined && item.badge > 0 && (
                        <span
                          className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full tabular-nums shrink-0 ${
                            isActive ? 'bg-white text-sky-700' : 'bg-rose-500 text-white'
                          }`}
                        >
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

      {/* Active Account & Sign Out Panel */}
      <div className="p-4 border-t border-sky-200 bg-white/75 space-y-3 shrink-0">
        <div className="p-3 bg-sky-50/80 rounded-xl border border-sky-200 flex flex-col gap-2">
          <div className="flex items-center gap-2 justify-between">
            <span className="text-[11px] font-bold text-slate-600 leading-none select-none">
              {lang === 'TH' ? 'สลับบัญชีทดสอบระบบ (RBAC):' : 'アカウント切替 (RBAC):'}
            </span>
          </div>

          <div className="relative">
            <select
              value={currentUser.id}
              onChange={handleUserChange}
              className="w-full bg-white text-slate-800 text-xs rounded-lg px-2.5 py-1.5 pr-7 border border-sky-200 focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500 appearance-none font-semibold cursor-pointer"
            >
              {allUsers.filter((u) => hasValidEmployeeEmail(u)).map((u) => (
                <option key={u.id} value={u.id}>
                  {u.username} - {lang === 'TH' ? (u.nameTh || u.name) : (u.nameEng || u.name)} ({u.role})
                </option>
              ))}
            </select>
            <ChevronsUpDown className="w-3.5 h-3.5 text-sky-600 absolute right-2 top-2 pointer-events-none" />
          </div>

          <div className="flex justify-between items-center mt-1 text-xs text-slate-600">
            <div className="font-bold truncate max-w-[155px] text-sky-900">
              {currentUser.role} · {currentUser.username}
            </div>
            {onLogout && (
              <button
                onClick={onLogout}
                className="text-rose-600 hover:text-rose-700 transition-colors font-bold flex items-center gap-1 cursor-pointer bg-rose-50 hover:bg-rose-100 border border-rose-200 px-2 py-1 rounded-lg text-[11px] whitespace-nowrap shrink-0"
              >
                <LogOut className="w-3 h-3" />
                <span>{lang === 'TH' ? 'ออกจากระบบ' : 'ログアウト'}</span>
              </button>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2 text-[10px] text-slate-500 px-1 leading-normal select-none">
          <BookOpen className="w-3.5 h-3.5 text-sky-600 shrink-0" />
          <span>SUMINO-AAPICO Auto Quality Control · ISO 9001</span>
        </div>
      </div>
    </aside>
  );
}
