import React from 'react';
import { motion } from 'motion/react';
import { 
  FileText, 
  CheckSquare, 
  Share2, 
  RotateCcw, 
  TrendingUp, 
  FileSpreadsheet, 
  UserCheck, 
  Bell, 
  ArrowRight, 
  PlusCircle, 
  History,
  Lock,
  Printer,
  Sparkles
} from 'lucide-react';
import { DARForm, User, AuditTrail } from '../types/dar';
import { getDarWorkflowSummary } from '../utils/darWorkflowStatus';

interface DashboardViewProps {
  dars: DARForm[];
  currentUser: User;
  setTab: (tab: string) => void;
  lang: 'TH' | 'JP' | 'EN';
  translations: any;
  audits: AuditTrail[];
  onOpenDar: (dar: DARForm) => void;
}

export default function DashboardView({
  dars,
  currentUser,
  setTab,
  lang,
  translations,
  audits,
  onOpenDar
}: DashboardViewProps) {
  const t = translations[lang];

  // Core metrics
  const totalCount = dars.length;
  
  // Pending actions according to user role:
  // - Approver: needs to sign checkedBy
  // - DCC: needs checklist approval
  // - QMR: needs QMR Approval status Checked by DCC
  const pendingApprovalCount = dars.filter(d => {
    if (d.status === 'pending_approval' && currentUser.role === 'Approver') return true;
    if (d.status === 'pending_dcc' && currentUser.role === 'DCC') return true;
    if (d.status === 'pending_qmr' && currentUser.role === 'QMR') return true;
    return false;
  }).length;

  const totalPending = dars.filter(d => d.status !== 'approved' && d.status !== 'not_approved').length;

  // Active copies distributed
  const distributedCount = dars.reduce((acc, d) => {
    const qty = d.distributions?.filter(dst => dst.status === 'distributed').length || 0;
    return acc + qty;
  }, 0);

  // Recalled copies count
  const recalledCount = dars.reduce((acc, d) => {
    const qty = d.distributions?.filter(dst => dst.status === 'recalled').length || 0;
    return acc + qty;
  }, 0);

  // Chart calculation metrics
  const countNewRegister = dars.filter(d => d.objective === 'new_register').length;
  const countRevised = dars.filter(d => d.objective === 'revised').length;
  const countCancelled = dars.filter(d => d.objective === 'cancelled').length;
  const countOthers = totalCount - (countNewRegister + countRevised + countCancelled);

  // Quick Action triggers matching user role
  const renderQuickActions = () => {
    switch (currentUser.role) {
      case 'User':
        return (
          <>
            <button
              onClick={() => setTab('dar_form')}
              className="p-4 bg-blue-50 hover:bg-blue-100/50 border border-blue-100 rounded-xl flex items-center justify-between text-blue-900 transition-colors text-left font-medium cursor-pointer"
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2 font-bold text-sm">
                  <PlusCircle className="w-4 h-4 text-blue-600" />
                  {lang === 'TH' ? 'สร้างคำขอ DAR ใหม่' : lang === 'JP' ? '新規格申請書作成' : 'Create New DAR'}
                </div>
                <div className="text-xs text-slate-500 font-normal">
                  {lang === 'TH' ? 'ยื่นระบบลงทะเบียน/แก้ไขคู่มือ' : lang === 'JP' ? '起案フォーム' : 'Draft actions request'}
                </div>
              </div>
              <ArrowRight className="w-4 h-4 text-blue-600 shrink-0" />
            </button>
            <button
              onClick={() => setTab('my_requests')}
              className="p-4 bg-slate-50 hover:bg-slate-100/50 border border-slate-200 rounded-xl flex items-center justify-between text-slate-800 transition-colors text-left font-medium cursor-pointer"
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2 font-bold text-sm">
                  <FileSpreadsheet className="w-4 h-4 text-emerald-600" />
                  {lang === 'TH' ? 'ประวัติคำขอของฉัน' : lang === 'JP' ? '自分の申請履歴' : 'My Request History'}
                </div>
                <div className="text-xs text-slate-500 font-normal">
                  {lang === 'TH' ? 'ติดตามสถานะเอกสารที่ฉันส่งขอ' : lang === 'JP' ? '自分の申請ステータスを確認' : 'Track my submitted requests'}
                </div>
              </div>
              <ArrowRight className="w-4 h-4 text-slate-500 shrink-0" />
            </button>
          </>
        );
      case 'Approver':
        return (
          <>
            <button
              onClick={() => setTab('approval')}
              className="p-4 bg-amber-50 hover:bg-amber-100/60 border border-amber-200 rounded-xl flex items-center justify-between text-amber-900 transition-colors text-left font-medium cursor-pointer"
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2 font-bold text-sm">
                  <CheckSquare className="w-4 h-4 text-amber-600" />
                  {lang === 'TH' ? 'ตรวจอนุมัติแบบร่างแผนก' : lang === 'JP' ? '部署内未承認件数' : 'Verify Department queue'}
                  {pendingApprovalCount > 0 && (
                    <span className="bg-rose-500 text-white text-[9px] px-1.5 py-0.5 rounded-full animate-bounce">
                      {pendingApprovalCount}
                    </span>
                  )}
                </div>
                <div className="text-xs text-slate-500 font-normal">
                  {lang === 'TH' ? 'ลงลายมือชื่อตรวจสอบ (Checked by)' : lang === 'JP' ? '詳細を審査して署名' : 'Sign Checked by items'}
                </div>
              </div>
              <ArrowRight className="w-4 h-4 text-amber-600 shrink-0" />
            </button>
            <button
              onClick={() => setTab('reports')}
              className="p-4 bg-slate-50 hover:bg-slate-100/50 border border-slate-200 rounded-xl flex items-center justify-between text-slate-800 transition-colors text-left font-medium cursor-pointer"
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2 font-bold text-sm">
                  <FileSpreadsheet className="w-4 h-4 text-blue-600" />
                  {lang === 'TH' ? 'เปิดรายงาน QMS' : lang === 'JP' ? 'QMS月次統計情報' : 'Open QMS Reports'}
                </div>
                <div className="text-xs text-slate-500 font-normal">
                  {lang === 'TH' ? 'รายงานแก้ไขและเรียกคืนเอกสาร' : lang === 'JP' ? '全監査ログ、PDF統計' : 'Recall audit statistics'}
                </div>
              </div>
              <ArrowRight className="w-4 h-4 text-slate-500 shrink-0" />
            </button>
          </>
        );
      case 'DCC':
        return (
          <>
            <button
              onClick={() => setTab('approval')}
              className="p-4 bg-indigo-50 hover:bg-indigo-100/50 border border-indigo-100 rounded-xl flex items-center justify-between text-indigo-900 transition-colors text-left font-medium cursor-pointer"
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2 font-bold text-sm">
                  <CheckSquare className="w-4 h-4 text-indigo-600" />
                  {lang === 'TH' ? 'บันทึกเกณฑ์ Checklist DCC' : lang === 'JP' ? 'DCC適合チェックリスト' : 'Log DCC Checklist Checklist'}
                  {pendingApprovalCount > 0 && (
                    <span className="bg-red-500 text-white text-[10px] px-1.5 py-0.5 rounded-full animate-pulse">
                      {pendingApprovalCount}
                    </span>
                  )}
                </div>
                <div className="text-xs text-slate-500 font-normal">
                  {lang === 'TH' ? 'ตรวจสอบเอกสาร หมายเลข และแก้ไข' : lang === 'JP' ? '文書番号、有効発効日日付' : 'Validate details & register'}
                </div>
              </div>
              <ArrowRight className="w-4 h-4 text-indigo-600 shrink-0" />
            </button>
            <button
              onClick={() => setTab('distribution')}
              className="p-4 bg-emerald-50 hover:bg-emerald-100/50 border border-emerald-100 rounded-xl flex items-center justify-between text-emerald-950 transition-colors text-left font-medium cursor-pointer relative"
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2 font-bold text-sm">
                  <Share2 className="w-4 h-4 text-emerald-600" />
                  {lang === 'TH' ? 'แจกจ่ายเอกสารควบคุม' : lang === 'JP' ? '管理対象配付指示' : 'Distribute Controlled Copy'}
                </div>
                <div className="text-xs text-slate-500 font-normal">
                  {lang === 'TH' ? 'บันทึกผู้รับและระดับสำเนา' : lang === 'JP' ? '紙・電子媒体の配布ログ登録' : 'Log distribution receipts'}
                </div>
              </div>
              <ArrowRight className="w-4 h-4 text-emerald-600 shrink-0" />
            </button>
          </>
        );
      case 'QMR':
        return (
          <>
            <button
              onClick={() => setTab('approval')}
              className="p-4 bg-rose-50 hover:bg-rose-100/50 border border-rose-100 rounded-xl flex items-center justify-between text-rose-900 transition-colors text-left font-medium cursor-pointer"
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2 font-bold text-sm">
                  <UserCheck className="w-4 h-4 text-rose-600" />
                  {lang === 'TH' ? 'พิจารณาสิทธิ์ QMR' : lang === 'JP' ? 'QMS最高決裁キュー' : 'Evaluate QMR decision'}
                  {pendingApprovalCount > 0 && (
                    <span className="bg-rose-500 text-white text-[9px] px-1.5 py-0.5 rounded-full animate-pulse">
                      {pendingApprovalCount}
                    </span>
                  )}
                </div>
                <div className="text-xs text-slate-500 font-normal">
                  {lang === 'TH' ? 'ลงลายเซ็นอนุมัติ/ไม่อนุมัติเป็นทางการ' : lang === 'JP' ? '管理責任者権限で登録可否' : 'Final official approval step'}
                </div>
              </div>
              <ArrowRight className="w-4 h-4 text-rose-600 shrink-0" />
            </button>
            <button
              onClick={() => setTab('recall')}
              className="p-4 bg-orange-50 hover:bg-orange-100/50 border border-orange-100 rounded-xl flex items-center justify-between text-orange-950 transition-colors text-left font-medium cursor-pointer"
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2 font-bold text-sm">
                  <RotateCcw className="w-4 h-4 text-orange-600" />
                  {lang === 'TH' ? 'เรียกคืนเอกสารเก่า' : lang === 'JP' ? '無効マスター回収監視' : 'Recall Obsolete Docs'}
                </div>
                <div className="text-xs text-slate-500 font-normal">
                  {lang === 'TH' ? 'ติดตามการส่งคืนต้นฉบับ DCC' : lang === 'JP' ? '旧リビジョンの破棄証明署名' : 'Track return signature values'}
                </div>
              </div>
              <ArrowRight className="w-3.5 h-3.5 text-orange-600 shrink-0" />
            </button>
          </>
        );
      default:
        return (
          <button
            onClick={() => setTab('audit_logs')}
            className="p-4 bg-slate-50 hover:bg-slate-100 rounded-xl flex items-center justify-between text-slate-850 text-left font-medium"
          >
            <div>
              <div className="font-bold text-sm">Audit History Logs</div>
              <div className="text-xs text-slate-500">Track server-wide transactions logs</div>
            </div>
          </button>
        );
    }
  };

  const chartMaxVal = Math.max(countNewRegister, countRevised, countCancelled, countOthers, 1) + 1;

  return (
    <div className="space-y-6">
      {/* Top Banner with Bell and active role banner */}
      <div className="flex flex-col md:flex-row pb-4 border-b border-slate-100 justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-800 tracking-tight flex items-center gap-2">
            {t.dashboard}
            <Sparkles className="w-5 h-5 text-indigo-500" />
          </h2>
          <p className="text-xs text-slate-500">
            {lang === 'TH' 
              ? `สวัสดีคุณ ${currentUser.name} — บทบาทบริหารงานของคุณในฐาน QMS คือ: ${currentUser.role}` 
              : lang === 'JP' 
              ? `こんにちは、${currentUser.nameJp} 様 — QMS権限ロール: ${currentUser.role}` 
              : `Hello, ${currentUser.username} — Current QMS System Role: ${currentUser.role}`}
          </p>
        </div>
        
        {/* Alerts Center Bell */}
        <div className="flex items-center gap-3">
          <div className="relative p-2.5 bg-slate-100 hover:bg-slate-100/80 text-slate-600 rounded-xl transition-colors cursor-pointer flex items-center justify-center">
            <Bell className="w-5 h-5 text-slate-700" />
            {totalPending > 0 && (
              <span className="absolute -top-1 -right-1 bg-rose-500 text-white text-[9px] font-extrabold w-5 h-5 rounded-full flex items-center justify-center border-2 border-white animate-bounce">
                {totalPending}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Grid statistics metrics widget */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Metric Card */}
        <div className="bg-gradient-to-br from-blue-900 to-indigo-950 text-white p-5 rounded-2xl shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-xs text-blue-200 uppercase font-bold tracking-wider">{lang === 'TH' ? 'คำขอทั้งหมด' : lang === 'JP' ? '全DAR登録件数' : 'Total DARs'}</span>
            <div className="p-2 bg-white/10 rounded-lg">
              <FileText className="w-5 h-5 text-white" />
            </div>
          </div>
          <div>
            <div className="text-3xl font-extrabold tracking-tight">{totalCount}</div>
            <p className="text-[10px] text-blue-300 mt-1">{lang === 'TH' ? 'ผ่านอนุมัติเเละบังคับใช้อยู่ล่าสุด' : lang === 'JP' ? '承認済みかつ有効なQMS文書' : 'Currently stored in index catalog'}</p>
          </div>
        </div>

        {/* Pending approvals Card */}
        <div className="bg-white border border-slate-200 p-5 rounded-2xl shadow-sm space-y-4 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs text-rose-500 uppercase font-black tracking-wider">{t.pendingApproval}</span>
            <div className="p-2 bg-rose-50 rounded-lg">
              <CheckSquare className="w-5 h-5 text-rose-500" />
            </div>
          </div>
          <div>
            <div className="text-3xl font-extrabold tracking-tight text-slate-900">
              {pendingApprovalCount}
              <span className="text-xs font-medium text-slate-400 ml-1.5">/ {totalPending} {lang === 'TH' ? 'คิวที่ค้าง' : lang === 'JP' ? '全体保留中' : 'total pending'}</span>
            </div>
            <p className="text-[10px] text-slate-500 mt-1">
              {lang === 'TH' ? 'รายการรอคุณลงมือดำเนินการตรวจ' : lang === 'JP' ? '現ロールで処置・承認が必要な件数' : 'Awaiting action under your role'}
            </p>
          </div>
        </div>

        {/* Distributed Card */}
        <div className="bg-white border border-slate-200 p-5 rounded-2xl shadow-sm space-y-4 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs text-emerald-600 uppercase font-bold tracking-wider">{t.distributedCount}</span>
            <div className="p-2 bg-emerald-50 rounded-lg">
              <Share2 className="w-5 h-5 text-emerald-600" />
            </div>
          </div>
          <div>
            <div className="text-3xl font-extrabold tracking-tight text-slate-900">{distributedCount}</div>
            <p className="text-[10px] text-zinc-500 mt-1">{lang === 'TH' ? 'จำนวนฉบับแจกจ่าย (A4/A3) หน้าไลน์ทำงาน' : lang === 'JP' ? '現場配布済コピー機配置数' : 'Active copies in plant production'}</p>
          </div>
        </div>

        {/* Recalled Card */}
        <div className="bg-white border border-slate-200 p-5 rounded-2xl shadow-sm space-y-4 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs text-amber-600 uppercase font-bold tracking-wider">{t.recalledCount}</span>
            <div className="p-2 bg-amber-50 rounded-lg">
              <RotateCcw className="w-5 h-5 text-amber-600" />
            </div>
          </div>
          <div>
            <div className="text-3xl font-extrabold tracking-tight text-slate-900">{recalledCount}</div>
            <p className="text-[10px] text-zinc-500 mt-1">{lang === 'TH' ? 'เอกสารเก่าถูกทำลายและกู้คืนสำเนา' : lang === 'JP' ? '旧リビジョン回収破棄署名済数' : 'Obsolete revisions revoked successfully'}</p>
          </div>
        </div>
      </div>

      {/* Main Grid for charts and task tables */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Visual Charts Card (pure interactive SVG for zero compile conflicts) */}
        <div className="bg-white border border-slate-200 p-6 rounded-2xl shadow-sm flex flex-col justify-between space-y-4">
          <div className="space-y-1">
            <h3 className="font-bold text-slate-800 text-sm flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-indigo-500" />
              {lang === 'TH' ? 'สัดส่วนวัตถุประสงค์ขึ้นทะเบียน' : lang === 'JP' ? '起案目的別分布統計' : 'Objectives Breakdown'}
            </h3>
            <p className="text-[11px] text-slate-500">
              {lang === 'TH' ? 'สรุปการแยกแยะหมวดหมู่ของเอกสารในองค์กร' : lang === 'JP' ? '申請目的比率のグラフ表示' : 'Distribution of active request aims'}
            </p>
          </div>

          {/* SVG representation chart */}
          <div className="h-44 w-full flex items-end justify-around border-b border-slate-100 pb-2">
            {[
              { label: t.newRegister, count: countNewRegister, color: 'bg-indigo-600' },
              { label: t.revised, count: countRevised, color: 'bg-blue-500' },
              { label: t.cancelled, count: countCancelled, color: 'bg-rose-500' },
              { label: t.other, count: countOthers, color: 'bg-slate-400' }
            ].map((bar, i) => {
              const pet = Math.max(5, Math.min(100, (bar.count / chartMaxVal) * 100));
              return (
                <div key={i} className="flex flex-col items-center w-12 group relative">
                  <div className="text-[11px] font-bold text-slate-800 mb-1 opacity-0 group-hover:opacity-100 transition-opacity absolute -top-5 bg-slate-800 text-white px-1.5 py-0.5 rounded shadow-sm z-10 font-mono">
                    {bar.count}
                  </div>
                  <div className="w-8 bg-slate-100 rounded-t-lg overflow-hidden h-32 flex items-end">
                    <div 
                      style={{ height: `${pet}%` }}
                      className={`w-full ${bar.color} transition-all duration-1000 rounded-t-lg`} 
                    />
                  </div>
                  <span className="text-[9px] text-slate-600 truncate max-w-[64px] text-center mt-2 mt-1.5 leading-tight select-none">
                    {bar.label.split(' ')[0]}
                  </span>
                </div>
              );
            })}
          </div>

          <div className="grid grid-cols-2 gap-2 text-[10px] text-zinc-500">
            <div className="flex items-center gap-1.5">
              <div className="w-2.5 h-2.5 rounded-full bg-indigo-600" />
              <span>{lang === 'TH' ? 'ขึ้นทะเบียน:' : 'Register:'} <strong>{countNewRegister}</strong></span>
            </div>
            <div className="flex items-center gap-1.5">
              <div className="w-2.5 h-2.5 rounded-full bg-blue-500" />
              <span>{lang === 'TH' ? 'แก้ไข:' : 'Revised:'} <strong>{countRevised}</strong></span>
            </div>
            <div className="flex items-center gap-1.5">
              <div className="w-2.5 h-2.5 rounded-full bg-rose-500" />
              <span>{lang === 'TH' ? 'ยกเลิก:' : 'Cancelled:'} <strong>{countCancelled}</strong></span>
            </div>
            <div className="flex items-center gap-1.5">
              <div className="w-2.5 h-2.5 rounded-full bg-slate-400" />
              <span>{lang === 'TH' ? 'อื่นๆ:' : 'Others:'} <strong>{countOthers}</strong></span>
            </div>
          </div>
        </div>

        {/* Queue Quick Action Panels */}
        <div className="bg-white border border-slate-200 p-6 rounded-2xl shadow-sm space-y-4 flex flex-col justify-between">
          <div className="space-y-1">
            <h3 className="font-bold text-slate-800 text-sm flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-indigo-500" />
              {t.quickAction}
            </h3>
            <p className="text-[11px] text-slate-500">
              {lang === 'TH' ? 'ทางด่วนปฏิบัติการตามระดับสิทธิ์ ISO9001' : lang === 'JP' ? 'ユーザー権限に基づいた推奨アクション' : 'Workflow shortcuts based in your credential'}
            </p>
          </div>

          <div className="flex-1 flex flex-col justify-center gap-3">
            {renderQuickActions()}
          </div>

          <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-100 flex items-center gap-2 text-[10px] text-slate-500 font-mono select-none">
            <Lock className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            <span>Authenticated under active session JWT code</span>
          </div>
        </div>

        {/* Recent Audit Timeline panel */}
        <div className="bg-white border border-slate-200 p-6 rounded-2xl shadow-sm flex flex-col justify-between space-y-4">
          <div className="space-y-1">
            <h3 className="font-bold text-slate-800 text-sm flex items-center gap-2">
              <History className="w-4 h-4 text-indigo-500" />
              {t.activityLogs}
            </h3>
            <p className="text-[11px] text-slate-500">
              {lang === 'TH' ? 'บันทึกประวัติการเปลี่ยนแปลงและอนุมัติแบบเรียลไทม์' : lang === 'JP' ? '直近の変更点・決裁のアクティビティログ' : 'Realtime compliance transaction trails'}
            </p>
          </div>

          <div className="flex-1 overflow-y-auto max-h-[170px] space-y-3.5 pr-1 scrollbar-thin">
            {audits.slice(0, 4).map((item, index) => (
              <div key={item.id || index} className="flex gap-2.5 text-xs">
                <div className="flex flex-col items-center shrink-0">
                  <div className={`w-2 h-2 rounded-full ${item.action.includes('Approve') ? 'bg-emerald-500' : item.action.includes('Reject') ? 'bg-rose-500' : 'bg-blue-500'}`} />
                  {index < 3 && <div className="w-0.5 min-h-[22px] bg-slate-100 flex-1" />}
                </div>
                <div className="space-y-0.5 flex-1">
                  <div className="flex justify-between items-center gap-2">
                    <span className="font-bold text-slate-800 leading-none">{item.action}</span>
                    <span className="text-[9px] text-slate-400 font-mono">{new Date(item.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                  </div>
                  <p className="text-[11px] text-slate-500 line-clamp-2 leading-relaxed">{item.details}</p>
                  <p className="text-[9px] text-slate-400 font-mono">by @{item.username} ({item.role})</p>
                </div>
              </div>
            ))}
          </div>

          <button
            onClick={() => setTab('audit_logs')}
            className="w-full text-center py-1.5 hover:bg-slate-50 border border-slate-100 text-[10px] uppercase font-bold tracking-wider text-indigo-600 rounded-lg transition-colors cursor-pointer"
          >
            {lang === 'TH' ? 'ดูประวัติทั้งหมด' : lang === 'JP' ? '全アクティビティを表示' : 'View full reports logs'}
          </button>
        </div>
      </div>

      {/* Recent requests list with workflow timelines */}
      <div className="bg-white border border-slate-200 rounded-2xl shadow-sm p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
          <div className="space-y-0.5">
            <h3 className="font-extrabold text-slate-800 text-base">
              {currentUser.role === 'User'
                ? (lang === 'TH' ? 'รายการคำร้องของฉันล่าสุด' : lang === 'JP' ? '自分の最近の申請一覧' : 'My Recent Requests')
                : (lang === 'TH' ? 'รายการคำร้องด้านเอกสารล่าสุด' : lang === 'JP' ? '最近の文書処置申請一覧' : 'Recent Document Action Requests')}
            </h3>
            <p className="text-xs text-slate-500">
              {currentUser.role === 'User'
                ? (lang === 'TH' ? 'แสดงเฉพาะประวัติคำขอที่คุณเป็นผู้ยื่นเรื่องเท่านั้น' : lang === 'JP' ? 'ご自身が提出した申請のみ表示しています' : 'Showing only requests submitted by you')
                : (lang === 'TH' ? 'คลิกที่ใบคำขอเพื่อเปิดตรวจสอบสถิติ ลงความเห็น หรือพิมพ์สำเนา' : lang === 'JP' ? '審査・印刷を希望する申請書をクリックして詳細表示できます' : 'Observe actions request history status paths')}
            </p>
          </div>
          <button 
            onClick={() => setTab(currentUser.role === 'User' ? 'my_requests' : 'reports')}
            className="text-xs text-indigo-600 hover:text-indigo-800 font-bold flex items-center gap-1 self-start sm:self-center cursor-pointer"
          >
            {lang === 'TH' ? 'ดูทั้งหมด' : lang === 'JP' ? '全申請表示' : 'See all items'}
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-100 text-slate-400 font-bold">
                <th className="py-2.5 px-3">{lang === 'TH' ? 'เลขที่ DAR' : lang === 'JP' ? 'DAR番号' : 'DAR No.'}</th>
                <th className="py-2.5 px-3">{lang === 'TH' ? 'แผนก/ฝ่าย' : lang === 'JP' ? '部門' : 'Department'}</th>
                <th className="py-2.5 px-3">{lang === 'TH' ? 'วัตถุประสงค์' : lang === 'JP' ? '目的' : 'Objective'}</th>
                <th className="py-2.5 px-3">{lang === 'TH' ? 'หมายเลขและชื่อเอกสาร' : lang === 'JP' ? '対象文書番号・名' : 'Document No. & Name'}</th>
                <th className="py-2.5 px-3 text-center">{lang === 'TH' ? 'ประวัติสถานะอนุมัติ' : lang === 'JP' ? '状態履歴' : 'Signoff Progress'}</th>
                <th className="py-2.5 px-3 text-right">{lang === 'TH' ? 'การจัดการ' : lang === 'JP' ? 'アクション' : 'Actions'}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {dars.slice(0, 5).map((dar) => {
                const badgeStyle = 
                  dar.status === 'approved' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' :
                  dar.status === 'draft' ? 'bg-slate-100 text-slate-700 border-slate-200' :
                  dar.status === 'rejected' || dar.status === 'not_approved' ? 'bg-rose-50 text-rose-700 border-rose-200' :
                  'bg-blue-50 text-blue-700 border-blue-200';
                
                return (
                  <tr key={dar.id} className="hover:bg-slate-50/50 transition-colors group">
                    <td className="py-3 px-3 font-semibold text-slate-800 font-mono tracking-wide">{dar.darNo}</td>
                    <td className="py-3 px-3">
                      <div className="font-medium text-slate-800">{dar.department}</div>
                      <div className="text-[10px] text-slate-400">{dar.section}</div>
                    </td>
                    <td className="py-3 px-3">
                      <span className="capitalize font-medium text-slate-700">
                        {dar.objective === 'new_register' ? t.newRegister.split(' ')[0] :
                         dar.objective === 'revised' ? t.revised.split(' ')[0] :
                         dar.objective === 'cancelled' ? t.cancelled.split(' ')[0] : t.other.split(' ')[0]}
                      </span>
                    </td>
                    <td className="py-3 px-3">
                      <div className="font-bold text-slate-900 truncate max-w-[200px]" title={dar.documents[0]?.documentName}>
                        {dar.documents[0]?.documentNo || 'None'}
                      </div>
                      <div className="text-[10px] text-slate-400 truncate max-w-[200px]" title={dar.documents[0]?.documentName}>
                        {dar.documents[0]?.documentName || 'No items requested'}
                      </div>
                    </td>
                    <td className="py-3 px-3">
                      {(() => {
                        const summary = getDarWorkflowSummary(dar);
                        const stepLabel =
                          lang === 'TH'
                            ? summary.headlineTh
                            : lang === 'JP'
                            ? summary.headlineJp
                            : summary.headlineEn;
                        return (
                          <div className="flex flex-col items-center gap-1 bg-sky-50/70 p-2 rounded-lg border border-sky-100">
                            <div className="flex items-center gap-1">
                              {summary.steps.map((s) => (
                                <span
                                  key={s.key}
                                  className={`w-2.5 h-2.5 rounded-full ${
                                    s.state === 'completed'
                                      ? 'bg-emerald-500'
                                      : s.state === 'current'
                                      ? 'bg-sky-500 animate-pulse'
                                      : s.state === 'rejected'
                                      ? 'bg-rose-500'
                                      : 'bg-slate-200'
                                  }`}
                                  title={lang === 'TH' ? s.labelTh : s.labelEn}
                                />
                              ))}
                              <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded border ${badgeStyle} ml-1`}>
                                {dar.status === 'approved'
                                  ? t.statusApproved
                                  : dar.status === 'pending_approval'
                                  ? t.statusPendingApproval
                                  : dar.status === 'pending_dcc'
                                  ? t.statusPendingDcc
                                  : dar.status === 'pending_qmr'
                                  ? t.statusPendingQmr
                                  : dar.status === 'rejected'
                                  ? t.statusRejected
                                  : dar.status === 'not_approved'
                                  ? t.statusNotApproved
                                  : t.statusDraft}
                              </span>
                            </div>
                            <span className="text-[10px] font-semibold text-sky-900 text-center leading-tight">
                              {stepLabel}
                            </span>
                          </div>
                        );
                      })()}
                    </td>
                    <td className="py-3 px-3 text-right">
                      <button
                        onClick={() => onOpenDar(dar)}
                        className="px-2.5 py-1 bg-slate-800 text-white hover:bg-slate-900 rounded-lg transition-colors font-medium text-[10px] cursor-pointer"
                      >
                        {lang === 'TH' ? 'เปิดใบ DAR' : lang === 'JP' ? '申請書を開く' : 'Open Document'}
                      </button>
                    </td>
                  </tr>
                );
              })}
              {dars.length === 0 && (
                <tr>
                  <td colSpan={6} className="py-6 text-center text-slate-400">
                    {lang === 'TH' ? 'ไม่มีรายการคำขอในขณะนี้' : 'No requests logged in context.'}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
