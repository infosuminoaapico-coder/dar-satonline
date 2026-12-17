import React, { useState, useMemo } from 'react';
import { motion } from 'motion/react';
import {
  FileText,
  Clock,
  CheckCircle2,
  ChevronRight,
  AlertCircle,
  FileEdit,
  Calendar,
  Eye,
  XCircle,
  Search,
  Mail,
  UserCheck
} from 'lucide-react';
import { DARForm, User, DARStatus } from '../types/dar';
import { recordAuditEvent } from '../services/firebaseService';
import { getDarWorkflowSummary } from '../utils/darWorkflowStatus';
import { createUniqueId } from '../utils/uniqueId';
import { isDarOwnedByUser } from '../utils/darOwnership';

interface MyRequestsViewProps {
  dars: DARForm[];
  currentUser: User;
  onOpenDar: (dar: DARForm) => void;
  lang: 'TH' | 'JP' | 'EN';
  translations: any;
  onUpdateStatus: (darId: string, newStatus: DARStatus, comment?: string) => void;
}

export default function MyRequestsView({
  dars,
  currentUser,
  onOpenDar,
  lang,
  translations,
  onUpdateStatus
}: MyRequestsViewProps) {
  const t = translations[lang];
  const isTh = lang === 'TH';
  const isJp = lang === 'JP';

  const isPrivilegedViewer = ['DCC', 'QMR', 'Admin', 'Approver'].includes(currentUser.role);

  const myOnlyDars = useMemo(
    () => dars.filter((dar) => isDarOwnedByUser(dar, currentUser)),
    [dars, currentUser]
  );

  const [scope, setScope] = useState<'mine' | 'all'>(() =>
    isPrivilegedViewer ? 'all' : 'mine'
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [confirmWithdrawId, setConfirmWithdrawId] = useState<string | null>(null);

  const effectiveScope = isPrivilegedViewer ? scope : 'mine';
  const baseList = effectiveScope === 'mine' ? myOnlyDars : dars;

  const displayedDars = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return baseList.filter((d) => {
      if (statusFilter !== 'all' && d.status !== statusFilter) return false;
      if (!q) return true;
      const docNo = d.documents?.[0]?.documentNo || '';
      const docName = d.documents?.[0]?.documentName || '';
      const reqName = d.requestedBy?.name || '';
      return (
        (d.darNo || '').toLowerCase().includes(q) ||
        docNo.toLowerCase().includes(q) ||
        docName.toLowerCase().includes(q) ||
        (d.department || '').toLowerCase().includes(q) ||
        reqName.toLowerCase().includes(q)
      );
    });
  }, [baseList, searchQuery, statusFilter]);

  const getToneBadgeClasses = (tone: ReturnType<typeof getDarWorkflowSummary>['badgeTone']) => {
    switch (tone) {
      case 'emerald':
        return 'bg-emerald-50 text-emerald-700 border-emerald-200';
      case 'sky':
        return 'bg-sky-50 text-sky-700 border-sky-200';
      case 'indigo':
        return 'bg-indigo-50 text-indigo-700 border-indigo-200';
      case 'amber':
        return 'bg-amber-50 text-amber-700 border-amber-200';
      case 'rose':
        return 'bg-rose-50 text-rose-700 border-rose-200';
      default:
        return 'bg-slate-100 text-slate-700 border-slate-200';
    }
  };

  const getStatusLabel = (status: DARStatus) => {
    switch (status) {
      case 'draft':
        return t.statusDraft;
      case 'pending_approval':
        return t.statusPendingApproval;
      case 'pending_dcc':
        return t.statusPendingDcc;
      case 'pending_qmr':
        return t.statusPendingQmr;
      case 'approved':
        return t.statusApproved;
      case 'rejected':
        return t.statusRejected;
      case 'not_approved':
        return t.statusNotApproved;
      default:
        return status;
    }
  };

  const executeWithdraw = (darId: string) => {
    onUpdateStatus(darId, 'draft', 'ความประสงค์ถอนคำขอดำเนินการชั่วคราวโดยผู้จัดทำ');
    const auditLog = {
      id: createUniqueId('log'),
      timestamp: new Date().toISOString(),
      userId: currentUser.id,
      username: currentUser.username,
      role: currentUser.role,
      action: 'Withdraw Request',
      details: `ผู้ทำรายการถอนขอคำเอกสารรหัส ${darId} เปลี่ยนสถานะเป็นแบบร่างสำเร็จ`,
      ipAddress: '127.0.0.1'
    };
    recordAuditEvent(auditLog).catch((err) => console.error(err));
    setConfirmWithdrawId(null);
  };

  return (
    <div className="space-y-5 text-xs animate-fade-in text-left">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-sky-200 pb-4 select-none">
        <div>
          <h2 className="text-xl md:text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2">
            <FileText className="w-5 h-5 text-sky-600" />
            <span>
              {isTh
                ? 'ประวัติการลงทะเบียนและติดตามขั้นตอนเอกสาร (DAR)'
                : isJp
                ? 'DAR登録履歴・承認進捗一覧'
                : 'DAR Registration History & Workflow Progress'}
            </span>
          </h2>
          <p className="text-slate-500 text-xs font-medium mt-1">
            {isPrivilegedViewer
              ? isTh
                ? 'แสดงรายการคำร้องขอขึ้นทะเบียน/แก้ไขเอกสารทั้งหมด พร้อมแจ้งสถานะว่าดำเนินการถึงขั้นตอนใดแล้ว'
                : isJp
                ? '登録済みDAR申請のリストと現在の承認ステップ（1〜4）を確認できます。'
                : 'Track all submitted DAR registrations and their current step-by-step approval progress.'
              : isTh
              ? 'แสดงเฉพาะประวัติรายการคำขอของฉัน และติดตามว่าดำเนินการถึงขั้นตอนใดแล้ว'
              : isJp
              ? 'ご自身のDAR申請履歴および現在の承認ステップ（1〜4）のみ表示されます。'
              : 'Showing your own DAR request history and current approval progress.'}
          </p>
        </div>

        {/* Scope switcher (only privileged roles can switch to All Registrations) */}
        {isPrivilegedViewer ? (
          <div className="flex bg-sky-100/70 border border-sky-200 p-1 rounded-xl shrink-0 self-start md:self-center">
            <button
              type="button"
              onClick={() => setScope('mine')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                effectiveScope === 'mine'
                  ? 'bg-sky-600 text-white shadow-sm'
                  : 'text-slate-600 hover:text-sky-900'
              }`}
            >
              {isTh ? `รายการของฉัน (${myOnlyDars.length})` : isJp ? `自分の申請 (${myOnlyDars.length})` : `My Requests (${myOnlyDars.length})`}
            </button>
            <button
              type="button"
              onClick={() => setScope('all')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                effectiveScope === 'all'
                  ? 'bg-sky-600 text-white shadow-sm'
                  : 'text-slate-600 hover:text-sky-900'
              }`}
            >
              {isTh ? `ประวัติลงทะเบียนทั้งหมด (${dars.length})` : isJp ? `全登録履歴 (${dars.length})` : `All Registrations (${dars.length})`}
            </button>
          </div>
        ) : (
          <div className="bg-sky-50 border border-sky-200 text-sky-800 px-3.5 py-2 rounded-xl text-xs font-bold shrink-0 self-start md:self-center">
            {isTh
              ? `คำขอของฉัน (${myOnlyDars.length} รายการ)`
              : isJp
              ? `自分の申請 (${myOnlyDars.length}件)`
              : `My Requests (${myOnlyDars.length})`}
          </div>
        )}
      </div>

      {/* Search & Status Filter Toolbar */}
      <div className="bg-white border border-sky-200 rounded-2xl p-3.5 shadow-sm flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={
              isTh
                ? 'ค้นหาเลขที่ DAR, หมายเลขเอกสาร, ชื่อเอกสาร, แผนก หรือผู้ขอ...'
                : isJp
                ? 'DAR番号・文書番号・文書名・部署・申請者で検索...'
                : 'Search DAR No., Doc No., Name, Dept, or Requester...'
            }
            className="w-full pl-9 pr-3 py-2 text-xs bg-sky-50/40 border border-sky-200 rounded-xl text-slate-800 focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500"
          />
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-3 py-2 text-xs bg-sky-50/40 border border-sky-200 rounded-xl text-slate-800 font-semibold focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500"
        >
          <option value="all">{isTh ? 'ทุกสถานะ (All Steps)' : isJp ? 'すべてのステータス' : 'All Statuses'}</option>
          <option value="draft">{t.statusDraft}</option>
          <option value="pending_approval">{t.statusPendingApproval}</option>
          <option value="pending_dcc">{t.statusPendingDcc}</option>
          <option value="pending_qmr">{t.statusPendingQmr}</option>
          <option value="approved">{t.statusApproved}</option>
          <option value="rejected">{t.statusRejected}</option>
          <option value="not_approved">{t.statusNotApproved}</option>
        </select>
      </div>

      {/* Registration List */}
      {displayedDars.length === 0 ? (
        <div className="bg-white border border-sky-200 rounded-2xl p-12 text-center text-slate-400 select-none">
          <FileText className="w-12 h-12 text-sky-200 mx-auto mb-3" />
          <h4 className="font-bold text-slate-700 text-sm">
            {isTh ? 'ไม่พบรายการประวัติการลงทะเบียนที่ตรงกับเงื่อนไข' : isJp ? '該当する登録履歴が見つかりません' : 'No registration history found'}
          </h4>
          <p className="text-[11px] text-slate-400 mt-1 max-w-md mx-auto">
            {isPrivilegedViewer && effectiveScope === 'mine' && dars.length > 0
              ? isTh
                ? 'คุณสามารถสลับไปดูแท็บ "ประวัติลงทะเบียนทั้งหมด" เพื่อติดตามเอกสารทุกแผนกในระบบได้'
                : 'Switch to "All Registrations" above to view all system records.'
              : isTh
              ? 'เริ่มสร้างคำร้องใหม่ได้จากปุ่ม "+ สร้างคำร้อง DAR ใหม่" ด้านบนขวา'
              : 'Create a new DAR request using the top-right button.'}
          </p>
        </div>
      ) : (
        <div className="space-y-3.5">
          {displayedDars.map((dar) => {
            const documentGrid = dar.documents?.[0];
            const summary = getDarWorkflowSummary(dar);
            const canWithdraw =
              isDarOwnedByUser(dar, currentUser) &&
              ['pending_approval', 'pending_dcc'].includes(dar.status);

            const headline = isTh
              ? summary.headlineTh
              : isJp
              ? summary.headlineJp
              : summary.headlineEn;
            const nextActor = isTh
              ? summary.nextActorTh
              : isJp
              ? summary.nextActorJp
              : summary.nextActorEn;

            return (
              <motion.div
                key={dar.id}
                whileHover={{ y: -1 }}
                className="bg-white border border-sky-200 rounded-2xl p-4 md:p-5 shadow-sm hover:border-sky-300 transition-all space-y-3.5"
              >
                {/* Top Summary Row */}
                <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-3">
                  <div className="space-y-1.5 flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-[11px] font-extrabold text-sky-900 bg-sky-100 border border-sky-200 rounded-lg px-2.5 py-0.5">
                        {dar.darNo || 'DAR-TEMP'}
                      </span>

                      <span
                        className={`text-[11px] font-bold px-2.5 py-0.5 rounded-lg border ${getToneBadgeClasses(
                          summary.badgeTone
                        )}`}
                      >
                        {headline}
                      </span>

                      <span className="text-[10px] font-semibold text-slate-500 bg-slate-100 px-2 py-0.5 rounded-lg">
                        {getStatusLabel(dar.status)}
                      </span>

                      <span className="text-[11px] text-slate-400 font-mono flex items-center gap-1 ml-auto lg:ml-0">
                        <Calendar className="w-3 h-3 text-slate-400" />
                        {dar.createdDate}
                      </span>
                    </div>

                    <h3 className="font-extrabold text-slate-900 text-sm md:text-base leading-snug">
                      {documentGrid?.documentNo ? (
                        <span className="font-mono text-sky-700 mr-2">[{documentGrid.documentNo}]</span>
                      ) : null}
                      {documentGrid?.documentName || dar.documentTypeOtherDetails || 'Unnamed QMS Document'}
                    </h3>

                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-slate-500">
                      <span>
                        <strong className="text-slate-700">Rev:</strong>{' '}
                        <span className="font-mono">{documentGrid?.revision || '00'}</span>
                      </span>
                      <span>
                        <strong className="text-slate-700">{isTh ? 'ฝ่าย/แผนก:' : 'Dept:'}</strong>{' '}
                        {dar.department || '-'} {dar.section ? `(${dar.section})` : ''}
                      </span>
                      <span>
                        <strong className="text-slate-700">{isTh ? 'ผู้ยื่นขอ:' : 'Requester:'}</strong>{' '}
                        {dar.requestedBy?.name || dar.requestedBy?.nameEng || '-'}
                      </span>
                      {dar.lastEmailSentAt && (
                        <span className="inline-flex items-center gap-1 text-sky-700 font-semibold">
                          <Mail className="w-3 h-3" />
                          {isTh ? 'ส่งเมล์แจ้งแล้ว:' : 'Emailed:'}{' '}
                          {new Date(dar.lastEmailSentAt).toLocaleString(isTh ? 'th-TH' : 'ja-JP')}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => onOpenDar(dar)}
                      className="bg-sky-600 hover:bg-sky-700 text-white font-bold py-2 px-3.5 rounded-xl text-[11px] flex items-center gap-1.5 cursor-pointer transition-colors shadow-sm whitespace-nowrap shrink-0"
                    >
                      {dar.status === 'draft' ? (
                        <FileEdit className="w-3.5 h-3.5" />
                      ) : (
                        <Eye className="w-3.5 h-3.5" />
                      )}
                      <span>
                        {dar.status === 'draft'
                          ? isTh
                            ? 'แก้ไขและส่งขออนุมัติ'
                            : isJp
                            ? '編集・提出'
                            : 'Edit Draft'
                          : isTh
                          ? 'เปิดดูรายละเอียด DAR'
                          : isJp
                          ? '詳細を見る'
                          : 'View DAR'}
                      </span>
                    </button>

                    {canWithdraw && (
                      confirmWithdrawId === dar.id ? (
                        <div className="flex items-center gap-1.5 bg-rose-50 border border-rose-200 rounded-xl px-2.5 py-1.5">
                          <span className="text-[10px] font-bold text-rose-700">
                            {isTh ? 'ยืนยันดึงกลับเป็นร่าง?' : 'Withdraw?'}
                          </span>
                          <button
                            type="button"
                            onClick={() => executeWithdraw(dar.id)}
                            className="px-2 py-0.5 bg-rose-600 text-white rounded text-[10px] font-bold cursor-pointer"
                          >
                            {isTh ? 'ยืนยัน' : 'Yes'}
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmWithdrawId(null)}
                            className="px-2 py-0.5 bg-white text-slate-600 border border-slate-200 rounded text-[10px] font-semibold cursor-pointer"
                          >
                            {isTh ? 'ยกเลิก' : 'No'}
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmWithdrawId(dar.id)}
                          className="bg-rose-50 hover:bg-rose-100 text-rose-600 border border-rose-200 font-bold py-2 px-3 rounded-xl text-[11px] flex items-center gap-1 cursor-pointer transition-colors whitespace-nowrap shrink-0"
                        >
                          <XCircle className="w-3.5 h-3.5 text-rose-500" />
                          <span>{isTh ? 'ถอนคำขอ' : isJp ? '取り下げ' : 'Withdraw'}</span>
                        </button>
                      )
                    )}
                  </div>
                </div>

                {/* 4-Step Workflow Progress Panel */}
                <div className="bg-sky-50/50 border border-sky-100 rounded-xl p-3 space-y-2.5">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 text-[11px]">
                    <div className="flex items-center gap-1.5 font-bold text-sky-900">
                      <UserCheck className="w-3.5 h-3.5 text-sky-600 shrink-0" />
                      <span>
                        {isTh ? 'ผู้รับผิดชอบขั้นตอนนี้: ' : isJp ? '現在の担当: ' : 'Current Actor: '}
                        <span className="text-sky-700">{nextActor}</span>
                      </span>
                    </div>
                    <span className="font-mono text-[10px] font-bold text-sky-700 tabular-nums">
                      {isTh ? `ความคืบหน้า ${summary.progressPercent}%` : `${summary.progressPercent}%`}
                    </span>
                  </div>

                  {/* Step Grid (1 -> 4) */}
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                    {summary.steps.map((step) => {
                      const label = isTh ? step.labelTh : isJp ? step.labelJp : step.labelEn;
                      const cardStyle =
                        step.state === 'completed'
                          ? 'bg-emerald-50/90 border-emerald-200 text-emerald-900'
                          : step.state === 'current'
                          ? 'bg-white border-sky-400 text-sky-900 ring-1 ring-sky-300'
                          : step.state === 'rejected'
                          ? 'bg-rose-50 border-rose-300 text-rose-900'
                          : 'bg-white/70 border-slate-200 text-slate-400';

                      return (
                        <div
                          key={step.key}
                          className={`rounded-lg border px-2.5 py-2 flex items-start gap-2 transition-colors ${cardStyle}`}
                        >
                          <div className="mt-0.5 shrink-0">
                            {step.state === 'completed' ? (
                              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                            ) : step.state === 'current' ? (
                              <Clock className="w-3.5 h-3.5 text-sky-600 animate-pulse" />
                            ) : step.state === 'rejected' ? (
                              <AlertCircle className="w-3.5 h-3.5 text-rose-600" />
                            ) : (
                              <ChevronRight className="w-3.5 h-3.5 text-slate-300" />
                            )}
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="text-[11px] font-bold truncate">{label}</div>
                            <div className="text-[10px] opacity-80 truncate">
                              {step.actorName
                                ? `${step.actorName}${step.date ? ` · ${step.date}` : ''}`
                                : step.state === 'current'
                                ? isTh
                                  ? 'กำลังรอดำเนินการ'
                                  : isJp
                                  ? '処理待ち'
                                  : 'In Progress'
                                : isTh
                                ? 'รอลำดับถัดไป'
                                : isJp
                                ? '待機中'
                                : 'Pending'}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );
}
