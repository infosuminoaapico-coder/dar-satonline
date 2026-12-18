import React, { useState } from 'react';
import { motion } from 'motion/react';
import { 
  CheckSquare, 
  UserCheck, 
  ArrowRight, 
  AlertCircle, 
  MessageSquare, 
  Clock, 
  CheckCircle2, 
  XCircle,
  ShieldCheck, 
  ChevronRight,
  Sparkles,
  Mail
} from 'lucide-react';
import { DARForm, User, DARStatus } from '../types/dar';
import StakeholderEmailPicker from './StakeholderEmailPicker';
import { EmailDispatchedPayload } from './DarFormView';
import { recordAuditEvent } from '../services/firebaseService';
import { buildDarTemplateInputFromForm } from '../utils/darTemplateImage';
import { createUniqueId } from '../utils/uniqueId';
import { isDarOwnedByUser } from '../utils/darOwnership';

interface ApprovalHubProps {
  dars: DARForm[];
  currentUser: User;
  allUsers: User[];
  onOpenDar: (dar: DARForm) => void;
  lang: 'TH' | 'JP' | 'EN';
  translations: any;
  onUpdateStatus: (darId: string, newStatus: DARStatus, comment?: string) => void;
  onEmailSent?: (info: EmailDispatchedPayload) => Promise<void> | void;
}

export default function ApprovalHub({
  dars,
  currentUser,
  allUsers,
  onOpenDar,
  lang,
  translations,
  onUpdateStatus,
  onEmailSent
}: ApprovalHubProps) {
  const t = translations[lang];
  const [commentText, setCommentText] = useState('');
  const [selectedDarForAction, setSelectedDarForAction] = useState<DARForm | null>(null);
  const [emailPickerDarId, setEmailPickerDarId] = useState<string | null>(null);
  const [emailSelectedIdsMap, setEmailSelectedIdsMap] = useState<Record<string, string[]>>({});

  // Filter queue depending on user role
  const getQueueForRole = () => {
    switch (currentUser.role) {
      case 'Approver':
        return dars.filter(d => d.status === 'pending_approval');
      case 'DCC':
        return dars.filter(d => d.status === 'pending_dcc');
      case 'QMR':
        return dars.filter(d => d.status === 'pending_qmr');
      case 'Admin':
        // Admin sees all in-flight requests that aren't finalized
        return dars.filter(d => d.status !== 'approved' && d.status !== 'draft' && d.status !== 'not_approved');
      default:
        // Regular user sees their own active requests (excluding finished ones like approved & not_approved)
        return dars.filter(d => isDarOwnedByUser(d, currentUser) && d.status !== 'draft' && d.status !== 'approved' && d.status !== 'not_approved');
    }
  };

  const queue = getQueueForRole();

  const handleAction = (darId: string, action: 'approve' | 'reject') => {
    let nextStatus: DARStatus = 'draft';
    const currentDar = dars.find(d => d.id === darId);
    if (!currentDar) return;

    if (action === 'approve') {
      if (currentDar.status === 'pending_approval') nextStatus = 'pending_dcc';
      else if (currentDar.status === 'pending_dcc') nextStatus = 'pending_qmr';
      else if (currentDar.status === 'pending_qmr') nextStatus = 'approved';
    } else {
      // Reject
      if (currentDar.status === 'pending_approval') nextStatus = 'rejected';
      else if (currentDar.status === 'pending_dcc') nextStatus = 'rejected';
      else if (currentDar.status === 'pending_qmr') nextStatus = 'not_approved';
    }

    onUpdateStatus(darId, nextStatus, commentText);
    
    // Log Audit trail
    const auditLog = {
      id: createUniqueId('log'),
      timestamp: new Date().toISOString(),
      userId: currentUser.id,
      username: currentUser.username,
      role: currentUser.role,
      action: action === 'approve' ? 'Approve Step' : 'Reject Step',
      details: `ทำการ ${action === 'approve' ? 'อนุมัติ' : 'ปฏิเสธ'} คำขอเอกสาร ${currentDar.darNo} ความเห็น: "${commentText || 'ไม่มีรายละเอียด'}" จากสถานะ ${currentDar.status} ไปยัง ${nextStatus}`,
      ipAddress: '127.0.0.1'
    };

    recordAuditEvent(auditLog).catch(err => console.error(err));

    setCommentText('');
    setSelectedDarForAction(null);
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 pb-4 border-b border-sky-100">
        <div>
          <h2 className="text-xl font-bold text-slate-800 tracking-tight flex items-center gap-2">
            <CheckSquare className="w-5 h-5 text-sky-600" />
            {t.pendingApproval}
          </h2>
          <p className="text-xs text-slate-500">
            {lang === 'TH' 
              ? `คิวงานตรวจสอบและตัดสินใจอนุมัติสำหรับระดับสิทธิ์: ${currentUser.role}` 
              : `Workflow clearance queue for system permission: ${currentUser.role}`}
          </p>
        </div>

        {currentUser.signatureUrl && (
          <div className="flex items-center gap-2.5 bg-sky-50 border border-sky-200 px-3 py-1.5 rounded-xl">
            <img
              src={currentUser.signatureUrl}
              alt="Saved Digital Signature"
              className="h-7 max-w-[90px] object-contain bg-white border border-sky-200 rounded px-1"
            />
            <span className="text-[11px] font-bold text-sky-800">
              {lang === 'TH'
                ? 'จดจำลายเซ็นดิจิทัลแล้ว (ประทับอัตโนมัติเมื่ออนุมัติ)'
                : lang === 'JP'
                ? '電子署名を記憶済み (承認時に自動押印)'
                : 'Saved signature auto-applied on approval'}
            </span>
          </div>
        )}
      </div>

      {/* Workflow Path Indicators Visualizer */}
      <div className="bg-white border border-slate-200 p-5 rounded-2xl shadow-sm space-y-4">
        <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest">
          {lang === 'TH' ? 'ขั้นตอนติดตามเส้นทาง Workflow อนุมัติเอกสาร ISO' : 'ISO Compliance Document Workflow Status Paths'}
        </h3>
        
        <div className="grid grid-cols-4 gap-4 text-center text-xs relative max-w-3xl">
          {/* Arrow guide overlays */}
          <div className="col-span-1 p-3 bg-indigo-50 border border-indigo-100 text-indigo-950 rounded-xl relative flex flex-col items-center justify-between min-h-[90px]">
            <Clock className="w-4 h-4 text-indigo-500" />
            <div className="font-bold">1. ผู้ร้องขอยื่นขอ</div>
            <div className="text-[10px] text-slate-500 font-medium leading-none">Draft & Dispatch</div>
            <span className="absolute -right-2 top-1/2 -translate-y-1/2 text-slate-300 z-10"><ChevronRight className="w-4 h-4" /></span>
          </div>

          <div className="col-span-1 p-3 bg-amber-50 border border-amber-100 text-amber-950 rounded-xl relative flex flex-col items-center justify-between min-h-[90px]">
            <UserCheck className="w-4 h-4 text-amber-500" />
            <div className="font-bold">2. หัวหน้าแผนกตรวจ</div>
            <div className="text-[10px] text-slate-500 font-medium leading-none">Checked By Sign</div>
            <span className="absolute -right-2 top-1/2 -translate-y-1/2 text-slate-300 z-10"><ChevronRight className="w-4 h-4" /></span>
          </div>

          <div className="col-span-1 p-3 bg-sky-50 border border-sky-100 text-sky-950 rounded-xl relative flex flex-col items-center justify-between min-h-[90px]">
            <ShieldCheck className="w-4 h-4 text-sky-500" />
            <div className="font-bold">3. DCC ตรวจ Checklist</div>
            <div className="text-[10px] text-slate-500 font-medium leading-none">Compliance Audit</div>
            <span className="absolute -right-2 top-1/2 -translate-y-1/2 text-slate-300 z-10"><ChevronRight className="w-4 h-4" /></span>
          </div>

          <div className="col-span-1 p-3 bg-emerald-50 border border-emerald-100 text-emerald-900 rounded-xl relative flex flex-col items-center justify-between min-h-[90px]">
            <CheckCircle2 className="w-4 h-4 text-emerald-500" />
            <div className="font-bold">4. QMR ลงนามอนุมัติ</div>
            <div className="text-[10px] text-slate-500 font-medium leading-none">Effective Deployment</div>
          </div>
        </div>
      </div>

      {/* Main List Table queue */}
      <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden p-6 space-y-4">
        <div className="flex justify-between items-center border-b border-slate-100 pb-3">
          <h3 className="font-extrabold text-slate-800 text-sm">
            {lang === 'TH' ? 'รายการรอการจัดการในคิวของคุณ' : 'Active requests assigned to your check queue'} ({queue.length})
          </h3>
          <span className="text-[10px] bg-slate-100 text-slate-500 px-2 py-0.5 rounded font-mono uppercase font-bold">
            Live Queue Sync
          </span>
        </div>

        {queue.length === 0 ? (
          <div className="text-center py-12 space-y-3">
            <div className="p-3 bg-slate-50 rounded-full inline-block text-slate-300">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <h4 className="text-sm font-bold text-slate-700">
              {lang === 'TH' ? 'ไม่มีรายการเอกสารค้างอนุมัติในเวลานี้' : 'Excellent! Your queue is completely cleared'}
            </h4>
            <p className="text-xs text-slate-400">
              {lang === 'TH' ? 'เมื่อมีคำขอยื่นเข้ามาใหม่ ระบบจะทำการส่งสัญญาณเเจ้งเตือนในหน้านี้ทันที' : 'New action request entries will update here automatically'}
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {queue.map((dar) => (
              <div 
                key={dar.id} 
                className="p-4 border border-slate-200 rounded-xl hover:border-indigo-200 hover:bg-slate-50/20 transition-all space-y-3 relative group"
              >
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
                  <div className="space-y-1">
                    <span className="text-[10px] bg-indigo-50 text-indigo-700 font-mono font-bold px-2 py-0.5 rounded border border-indigo-200">
                      {dar.darNo}
                    </span>
                    <h3 className="text-sm font-bold text-slate-900 mt-1">
                      {dar.documents[0]?.documentNo || 'No Document No.'} : {dar.documents[0]?.documentName || 'No Document Name'}
                    </h3>
                    <p className="text-xs text-slate-500">
                      {lang === 'TH' ? 'ยื่นเสนอโดยแผนก:' : 'Requested by dept:'} <strong>{dar.department} ({dar.requestedBy?.name})</strong> เมื่อ {dar.createdDate}
                    </p>
                  </div>

                  <span className="text-xs bg-amber-50 text-amber-700 border border-amber-200 font-semibold px-2.5 py-1 rounded-lg flex items-center gap-1">
                    <AlertCircle className="w-3.5 h-3.5 text-amber-600" />
                    <span>
                      {dar.status === 'pending_approval' ? 'รอหัวหน้าตรวจทาน (Checked by)' :
                       dar.status === 'pending_dcc' ? 'รอ DCC บันทึกตรวจสอบ' : 'รอ QMR อนุมัติขั้นสุดท้าย'}
                    </span>
                  </span>
                </div>

                <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg text-xs font-serif text-slate-700 leading-relaxed italic">
                  <strong>{lang === 'TH' ? 'รายละเอียดปรับปรุง: ' : 'Suggested Change details: '}</strong>
                  "{dar.documents[0]?.details || 'ไม่ได้ระบุเหตุผล'}"
                </div>

                <div className="flex flex-wrap justify-between items-center gap-3 pt-2 border-t border-slate-100">
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      onClick={() => onOpenDar(dar)}
                      className="px-3 py-1.5 bg-sky-700 text-white rounded-lg text-xs font-semibold hover:bg-sky-800 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                    >
                      {lang === 'TH' ? 'เปิดตรวจสอบเอกสารฉบับเต็ม' : lang === 'JP' ? '文書詳細を確認' : 'Review Doc Sheet'}
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        if (emailPickerDarId === dar.id) {
                          setEmailPickerDarId(null);
                          return;
                        }
                        if (!emailSelectedIdsMap[dar.id]) {
                          const preselected = new Set<string>(dar.notifyUserIds || []);
                          if (dar.requestedBy?.userId && allUsers.some((u) => u.id === dar.requestedBy.userId)) {
                            preselected.add(dar.requestedBy.userId);
                          }
                          setEmailSelectedIdsMap((prev) => ({
                            ...prev,
                            [dar.id]: Array.from(preselected)
                          }));
                        }
                        setEmailPickerDarId(dar.id);
                      }}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer whitespace-nowrap shrink-0 flex items-center gap-1.5 ${
                        emailPickerDarId === dar.id
                          ? 'bg-sky-600 text-white border-sky-600'
                          : 'bg-sky-50 text-sky-700 hover:bg-sky-100 border-sky-200'
                      }`}
                    >
                      <Mail className="w-3.5 h-3.5" />
                      <span>
                        {lang === 'TH'
                          ? 'แจ้งเตือนเมล์ผู้เกี่ยวข้อง'
                          : lang === 'JP'
                          ? 'メール通知'
                          : 'Email Notify'}
                      </span>
                    </button>
                    
                    {/* Inline rapid approval helpers for Admin, Approver, DCC, QMR */}
                    {selectedDarForAction?.id === dar.id ? (
                      <div className="flex flex-wrap items-center gap-2 animate-fade-in">
                        <input
                          type="text"
                          placeholder={lang === 'TH' ? 'ระบุข้อคิดเห็นของคุณก่อนตัดสินใจ...' : 'Write comment details...'}
                          value={commentText}
                          onChange={(e) => setCommentText(e.target.value)}
                          className="bg-white border border-slate-300 rounded px-2 py-1 text-xs w-48 focus:outline-none"
                        />
                        <button
                          onClick={() => handleAction(dar.id, 'approve')}
                          className="px-3 py-1 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded cursor-pointer whitespace-nowrap"
                        >
                          {lang === 'TH' ? 'อนุมัติผ่าน' : 'Confirm OK'}
                        </button>
                        <button
                          onClick={() => handleAction(dar.id, 'reject')}
                          className="px-3 py-1 bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold rounded cursor-pointer whitespace-nowrap"
                        >
                          {lang === 'TH' ? 'ส่งคืนแก้ไข' : 'Reject'}
                        </button>
                        <button
                          onClick={() => setSelectedDarForAction(null)}
                          className="text-xs text-slate-400 hover:text-slate-600 font-bold cursor-pointer"
                        >
                          [ยกเลิก]
                        </button>
                      </div>
                    ) : (
                      <button
                        onClick={() => setSelectedDarForAction(dar)}
                        className="px-3 py-1.5 bg-indigo-50 text-indigo-700 hover:bg-indigo-100 rounded-lg text-xs font-semibold border border-indigo-200 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                      >
                        {lang === 'TH' ? 'ลงมติพิจารณาด่วน (Approve / Reject)' : 'Fast Decision Action'}
                      </button>
                    )}
                  </div>

                  <span className="text-[10px] text-slate-400 font-mono">
                    ISO Document Code: WI-QMS-01
                  </span>
                </div>

                {emailPickerDarId === dar.id && (
                  <div className="pt-2">
                    <StakeholderEmailPicker
                      allUsers={allUsers}
                      selectedUserIds={emailSelectedIdsMap[dar.id] || []}
                      onChangeSelected={(ids) =>
                        setEmailSelectedIdsMap((prev) => ({ ...prev, [dar.id]: ids }))
                      }
                      darContext={buildDarTemplateInputFromForm(dar)}
                      currentUser={currentUser}
                      lang={lang}
                      compact
                      onEmailDispatched={(info) => {
                        onEmailSent?.({
                          recipientCount: info.recipientCount,
                          darNo: dar.darNo,
                          recipients: info.recipients,
                          timestamp: info.timestamp,
                          notifyUserIds: emailSelectedIdsMap[dar.id] || dar.notifyUserIds || [],
                          darFormSnapshot: {
                            ...dar,
                            notifyUserIds: emailSelectedIdsMap[dar.id] || dar.notifyUserIds || [],
                            lastEmailSentAt: info.timestamp
                          },
                          mode: info.mode,
                          mailtoUrl: info.mailtoUrl
                        });
                      }}
                    />
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
