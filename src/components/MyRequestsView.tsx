import React from 'react';
import { motion } from 'motion/react';
import { 
  FileText, 
  Trash2, 
  Clock, 
  CheckCircle2, 
  ChevronRight, 
  AlertCircle, 
  FileEdit,
  ArrowRight,
  ShieldAlert,
  Calendar,
  Sparkles,
  RefreshCw,
  Eye,
  XCircle
} from 'lucide-react';
import { DARForm, User, DARStatus } from '../types/dar';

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

  // Filter requests initiated by the current logged-in user
  const myDars = dars.filter(d => d.requestedBy?.userId === currentUser.id);

  const getStatusStyle = (status: DARStatus) => {
    switch (status) {
      case 'draft':
        return 'bg-slate-100 text-slate-700 border-slate-200';
      case 'pending_approval':
        return 'bg-blue-50 text-blue-700 border-blue-200';
      case 'pending_dcc':
        return 'bg-purple-50 text-purple-700 border-purple-200';
      case 'pending_qmr':
        return 'bg-amber-50 text-amber-700 border-amber-200';
      case 'approved':
        return 'bg-emerald-50 text-emerald-700 border-emerald-200';
      case 'rejected':
        return 'bg-rose-50 text-rose-700 border-rose-200';
      case 'not_approved':
        return 'bg-rose-100 text-rose-800 border-rose-200';
      default:
        return 'bg-slate-100 text-slate-600 border-slate-200';
    }
  };

  const getStatusLabel = (status: DARStatus) => {
    switch (status) {
      case 'draft': return t.statusDraft;
      case 'pending_approval': return t.statusPendingApproval;
      case 'pending_dcc': return t.statusPendingDcc;
      case 'pending_qmr': return t.statusPendingQmr;
      case 'approved': return t.statusApproved;
      case 'rejected': return t.statusRejected;
      case 'not_approved': return t.statusNotApproved;
      default: return status;
    }
  };

  const handleWithdraw = (darId: string) => {
    if (confirm(lang === 'TH' ? 'คุณแน่ใจหรือไม่ที่จะทำการยกเลิกคำขอนี้ก่อนการอนุมัติความเห็นหัวหน้างาน?' : 'Are you sure you want to cancel and withdraw this document action request before official review?')) {
      onUpdateStatus(darId, 'draft', 'ความประสงค์ถอนคำขอดำเนินการชั่วคราวโดยผู้จัดทำ');
      
      // Post log
      const auditLog = {
        id: 'log_' + Date.now(),
        timestamp: new Date().toISOString(),
        userId: currentUser.id,
        username: currentUser.username,
        role: currentUser.role,
        action: 'Withdraw Request',
        details: `ผู้ทำรายการถอนขอคำเอกสารรหัส ${darId} เปลี่ยนสถานะเป็นแบบร่างสำเร็จ`,
        ipAddress: '127.0.0.1'
      };
      
      fetch('/api/audits', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(auditLog)
      }).catch(err => console.error(err));
    }
  };

  return (
    <div className="space-y-6 text-xs animate-fade-in text-left">
      
      {/* Header element */}
      <div className="border-b border-slate-200 pb-5 select-none text-left">
        <h2 className="text-xl md:text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2">
          <FileText className="w-5 h-5 text-blue-900" />
          <span>{lang === 'TH' ? 'ทะเบียนติดตามคำร้องขอดำเนินการเอกสารของฉัน' : 'My QMS Document Requests Log'}</span>
        </h2>
        <p className="text-slate-500 text-xs font-semibold mt-1">
          {lang === 'TH' ? 'แสดงประวัติรายการคำร้อง DAR ทั้งหมดที่ริเริ่มโดยบัญชีพนักงานของคุณ ติดตามสถานะความคืบหน้าแบบเรียลไทม์' : 'Register summary of all document action request lists submitted by your account.'}
        </p>
      </div>

      {myDars.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-3xl p-12 text-center text-slate-400 select-none">
          <FileText className="w-12 h-12 text-slate-300 mx-auto mb-3" />
          <h4 className="font-bold text-slate-700">{lang === 'TH' ? 'ไม่พบบันทึกคำร้องของคุณ' : 'No submitted requests found'}</h4>
          <p className="text-[11px] text-slate-400 mt-1 max-w-sm mx-auto">
            {lang === 'TH' ? 'คุณยังไม่ได้เริ่มสร้างฟอร์มเอกสารใดๆ แตะปุ่ม "สร้างคำร้อง" ที่แถบมุมขวาบนเพื่อสร้างฉบับใหม่ทันที' : 'Initiate formal document procedures using the "Create DAR" quick button in top navbar.'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {myDars.map((dar) => {
            const documentGrid = dar.documents?.[0]; // Show main primary document description
            // Check if user is allowed to cancel/withdraw
            // Allowed ONLY before approvals are DCC finalized (i.e. status 'pending_approval' or 'draft' or 'pending_dcc')
            const canWithdraw = ['pending_approval', 'pending_dcc'].includes(dar.status);

            return (
              <motion.div 
                key={dar.id}
                whileHover={{ y: -1 }}
                className="bg-white border border-slate-200 rounded-2xl p-5 md:p-6 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-6 relative overflow-hidden"
              >
                
                {/* Left primary summary column */}
                <div className="space-y-2 flex-1 min-w-0">
                  <div className="flex items-center gap-2 select-none">
                    <span className="font-mono text-[10px] text-slate-400 bg-slate-100 rounded px-2 py-0.5 tracking-wider font-extrabold shadow-inner">
                      {dar.darNo || 'DAR-TEMP'}
                    </span>
                    <span className={`text-[10px] font-black tracking-wide font-sans py-0.5 px-2 rounded-full border uppercase ${getStatusStyle(dar.status)}`}>
                      {getStatusLabel(dar.status)}
                    </span>
                    <span className="text-[10px] text-slate-400 font-mono font-medium flex items-center gap-1 ml-auto md:ml-0">
                      <Calendar className="w-3 h-3 text-slate-300" />
                      {dar.createdDate}
                    </span>
                  </div>

                  <h3 className="font-extrabold text-[#0f172a] text-sm md:text-base leading-snug truncate">
                    {documentGrid?.documentName || dar.documentTypeOtherDetails || 'Unnamed requested Master doc'}
                  </h3>

                  {documentGrid && (
                    <div className="flex items-center gap-3 text-[10px] text-slate-500 font-medium">
                      <span className="font-mono font-bold text-slate-600 bg-slate-100/50 px-1.5 py-0.5 rounded">No: {documentGrid.documentNo || 'Auto'}</span>
                      <span className="bg-slate-200/50 px-1 pr-1.5 rounded py-0.5 font-semibold">Rev: {documentGrid.revision || '0'}</span>
                      <span className="text-slate-400 truncate max-w-sm italic hidden md:inline">"{documentGrid.details}"</span>
                    </div>
                  )}
                  
                  {/* Progress flow status indicators */}
                  <div className="pt-2 border-t border-slate-100 mt-2 flex items-center gap-2 flex-wrap">
                    <span className="text-[9px] text-slate-400 font-bold uppercase select-none">QMS Flow:</span>
                    <div className="flex items-center gap-1.5 text-[9px] font-bold text-slate-500">
                      <span className={`${dar.status !== 'draft' ? 'text-blue-600' : 'text-slate-300'}`}>Maker</span>
                      <ChevronRight className="w-2.5 h-2.5 text-slate-300" />
                      <span className={`${['pending_dcc', 'pending_qmr', 'approved'].includes(dar.status) ? 'text-blue-600' : dar.status === 'pending_approval' ? 'text-amber-500 animate-pulse' : 'text-slate-300'}`}>Approver</span>
                      <ChevronRight className="w-2.5 h-2.5 text-slate-300" />
                      <span className={`${['pending_qmr', 'approved'].includes(dar.status) ? 'text-purple-600' : dar.status === 'pending_dcc' ? 'text-amber-500 animate-pulse' : 'text-slate-300'}`}>DCC Center</span>
                      <ChevronRight className="w-2.5 h-2.5 text-slate-300" />
                      <span className={`${dar.status === 'approved' ? 'text-emerald-600 font-black' : dar.status === 'pending_qmr' ? 'text-rose-500 animate-pulse' : 'text-slate-300'}`}>QMR Release</span>
                    </div>
                  </div>
                </div>

                {/* Right actions column */}
                <div className="flex items-center gap-2.5 shrink-0 self-end md:self-center">
                  
                  {/* View Details / Edit draft options */}
                  <button
                    onClick={() => onOpenDar(dar)}
                    className="bg-slate-900 border border-slate-800 hover:bg-slate-800 text-white font-bold py-2 px-3.5 rounded-xl text-[11px] flex items-center gap-1 cursor-pointer transition-all shadow-sm"
                  >
                    {dar.status === 'draft' ? <FileEdit className="w-3.5 h-3.5 text-emerald-400" /> : <Eye className="w-3.5 h-3.5" />}
                    <span>{dar.status === 'draft' ? (lang === 'TH' ? 'แก้ไขแบบร่าง' : 'Edit Draft') : (lang === 'TH' ? 'ตรวจสอบแบบฟอร์ม' : 'View DAR')}</span>
                  </button>

                  {/* Cancel / Withdraw button (Can only cancel before manager approves) */}
                  {canWithdraw && (
                    <button
                      onClick={() => handleWithdraw(dar.id)}
                      className="bg-rose-50 hover:bg-rose-100 text-rose-600 border border-rose-200 font-bold py-2 px-3 rounded-xl text-[11px] flex items-center gap-1 cursor-pointer transition-all"
                      title="ยกเลิกการส่งคำร้องนี้ ดึงกลับมาเป็นแบบร่าง"
                    >
                      <XCircle className="w-3.5 h-3.5 text-rose-500" />
                      <span>{lang === 'TH' ? 'ยกเลิกคำขอ' : 'Cancel Request'}</span>
                    </button>
                  )}
                  
                </div>

              </motion.div>
            );
          })}
        </div>
      )}

    </div>
  );
}
