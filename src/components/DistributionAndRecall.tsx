import React, { useState } from 'react';
import { motion } from 'motion/react';
import { 
  Share2, 
  RotateCcw, 
  CheckCircle, 
  XOctagon, 
  Signature, 
  ShieldCheck, 
  FileCheck2, 
  History, 
  Building2,
  CalendarDays,
  FileText,
  Mail
} from 'lucide-react';
import { DARForm, User, DistributionRow } from '../types/dar';
import SignaturePad from './SignaturePad';
import StakeholderEmailPicker from './StakeholderEmailPicker';
import { EmailDispatchedPayload } from './DarFormView';
import { buildDarTemplateInputFromForm } from '../utils/darTemplateImage';
import { createUniqueId } from '../utils/uniqueId';

interface DistributionAndRecallProps {
  dars: DARForm[];
  currentUser: User;
  allUsers: User[];
  lang: 'TH' | 'JP' | 'EN';
  translations: any;
  onUpdateDistribution: (darId: string, distributions: DistributionRow[], actionLogEntry?: any) => void;
  onEmailSent?: (info: EmailDispatchedPayload) => Promise<void> | void;
  onSaveUserSignature?: (dataUrl: string) => void;
}

export default function DistributionAndRecall({
  dars,
  currentUser,
  allUsers,
  lang,
  translations,
  onUpdateDistribution,
  onEmailSent,
  onSaveUserSignature
}: DistributionAndRecallProps) {
  const t = translations[lang];
  const [activeSection, setActiveSection] = useState<'distribute' | 'recall'>('distribute');
  const [selectedDarId, setSelectedDarId] = useState<string | null>(null);
  const [activeSignTargetDept, setActiveSignTargetDept] = useState<string | null>(null);
  const [showDistEmailPicker, setShowDistEmailPicker] = useState(false);
  const [distEmailSelectedIds, setDistEmailSelectedIds] = useState<string[]>([]);

  // Filter approved DARs which have distribution requests (some department has A4/A3 copy > 0)
  const approvedDars = dars.filter(d => d.status === 'approved');

  const selectedDar = approvedDars.find(d => d.id === selectedDarId);

  // Handle clicking sign receipt
  const executeSignReceipt = (deptCode: string, signatureUrl: string) => {
    if (!selectedDarId || !selectedDar) return;

    const updatedDists = selectedDar.distributions.map(dist => {
      if (dist.deptCode === deptCode) {
        return {
          ...dist,
          receivedSign: signatureUrl,
          receivedDate: new Date().toISOString().substring(0, 10),
          status: 'distributed' as const
        };
      }
      return dist;
    });

    const docTitle = selectedDar.documents[0]?.documentName || 'Unknown Title';
    
    // Create an audit log trace details
    const actionLog = {
      id: createUniqueId('log'),
      timestamp: new Date().toISOString(),
      userId: currentUser.id,
      username: currentUser.username,
      role: currentUser.role,
      action: 'Acknowledge Distribution',
      details: `แผนก ${deptCode} ได้ทำการลงลายเซ็นรับเอกสารควบคุมเพื่อใช้ปฏิบัติงาน สำหรับใบคำขอ ${selectedDar.darNo} - "${docTitle}"`,
      ipAddress: '127.0.0.1'
    };

    onUpdateDistribution(selectedDarId, updatedDists, actionLog);
    setActiveSignTargetDept(null);
  };

  // Handle clicking return recall signature
  const executeSignRecall = (deptCode: string, signatureUrl: string) => {
    if (!selectedDarId || !selectedDar) return;

    const updatedDists = selectedDar.distributions.map(dist => {
      if (dist.deptCode === deptCode) {
        return {
          ...dist,
          returnSign: signatureUrl,
          returnDate: new Date().toISOString().substring(0, 10),
          status: 'recalled' as const
        };
      }
      return dist;
    });

    const docTitle = selectedDar.documents[0]?.documentName || 'Unknown Title';

    // Create audit log trace details
    const actionLog = {
      id: createUniqueId('log'),
      timestamp: new Date().toISOString(),
      userId: currentUser.id,
      username: currentUser.username,
      role: currentUser.role,
      action: 'Acknowledge Obsolete Recall',
      details: `ทำการกู้คืนชิ้นเอกสารเก่า/หมดอายุ และบันทึกลายเซ็นทำลายจากหน้าแผนก ${deptCode} เรียบร้อย - ใบคำขอ ${selectedDar.darNo} "${docTitle}"`,
      ipAddress: '127.0.0.1'
    };

    onUpdateDistribution(selectedDarId, updatedDists, actionLog);
    setActiveSignTargetDept(null);
  };

  return (
    <div className="space-y-6">
      {/* Tab Select Segment Menu */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center border-b border-slate-200 pb-3 gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-800 tracking-tight flex items-center gap-2">
            <Share2 className="w-5 h-5 text-indigo-500" />
            {lang === 'TH' ? 'การจัดเก็บ แจกจ่าย และขอกู้คืนเอกสารเก่า' : 'Distribution & Revision Recall Control Panel'}
          </h2>
          <p className="text-xs text-slate-500">
            {lang === 'TH' ? 'ควบคุมบัญชีสำเนาแจกจ่ายให้เป็นปัจจุบัน (ISO 9001:2015 Clause 7.5.3)' : 'Document distribution control registers and physical copy recall actions'}
          </p>
        </div>

        <div className="flex bg-slate-100 p-1 rounded-xl">
          <button
            onClick={() => { setActiveSection('distribute'); setSelectedDarId(null); }}
            className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${activeSection === 'distribute' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-900'}`}
          >
            <Share2 className="w-4 h-4 text-indigo-600" />
            {t.distributionPage}
          </button>
          <button
            onClick={() => { setActiveSection('recall'); setSelectedDarId(null); }}
            className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${activeSection === 'recall' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-900'}`}
          >
            <RotateCcw className="w-4 h-4 text-emerald-600" />
            {t.recallPage}
          </button>
        </div>
      </div>

      {/* Main Container Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Side: DAR forms select registry table list */}
        <div className="lg:col-span-4 bg-white border border-slate-200 rounded-2xl p-5 space-y-4">
          <h3 className="font-bold text-slate-800 text-sm flex items-center gap-2 border-b border-slate-100 pb-2">
            <Building2 className="w-4 h-4 text-indigo-500" />
            {lang === 'TH' ? 'ทะเบียนแม่แบบใบอนุมัติแล้ว' : 'Approved Registry Master'} 
            <span className="bg-emerald-50 text-emerald-700 border border-emerald-200 px-2 py-0.5 rounded text-[10px] font-mono">
              {approvedDars.length} Docs
            </span>
          </h3>

          <div className="space-y-2.5 max-h-[480px] overflow-y-auto pr-1 scrollbar-thin">
            {approvedDars.map((dar) => {
              const worksRequired = dar.distributions?.filter(d => {
                if (activeSection === 'distribute') return d.status === 'pending';
                return d.status === 'distributed';
              }).length || 0;

              return (
                <button
                  key={dar.id}
                  onClick={() => {
                    setSelectedDarId(dar.id);
                    const initialIds = new Set<string>(dar.notifyUserIds || []);
                    if (dar.requestedBy?.userId && allUsers.some((u) => u.id === dar.requestedBy.userId)) {
                      initialIds.add(dar.requestedBy.userId);
                    }
                    setDistEmailSelectedIds(Array.from(initialIds));
                  }}
                  className={`w-full text-left p-3.5 rounded-xl border transition-all flex justify-between items-start gap-2 relative group cursor-pointer ${
                    selectedDarId === dar.id 
                      ? 'bg-sky-50/70 border-sky-400 shadow-sm' 
                      : 'border-slate-200 hover:border-sky-300 hover:bg-sky-50/30'
                  }`}
                >
                  <div className="space-y-1 pr-1 truncate">
                    <span className="text-[9px] font-mono font-bold bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded">
                      {dar.darNo}
                    </span>
                    <h4 className="text-xs font-bold text-slate-800 truncate mt-1">
                      {dar.documents[0]?.documentNo || 'No Document no.'}
                    </h4>
                    <p className="text-[10px] text-slate-400 truncate leading-none">
                      {dar.documents[0]?.documentName || 'No Name'}
                    </p>
                  </div>

                  {worksRequired > 0 && (
                    <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded-full shrink-0 tabular-nums ${activeSection === 'distribute' ? 'bg-amber-100 text-amber-800' : 'bg-sky-100 text-sky-800'}`}>
                      {worksRequired} tasks
                    </span>
                  )}
                </button>
              );
            })}

            {approvedDars.length === 0 && (
              <div className="text-center py-10 text-slate-400 text-xs">
                {lang === 'TH' ? 'ไม่มีบันทึกเอกสารที่ผ่านอนุมัติเพื่อแจกจ่าย' : 'No approved documents found to process.'}
              </div>
            )}
          </div>
        </div>

        {/* Right Side: Active Distributions Detail list action */}
        <div className="lg:col-span-8 bg-white border border-slate-200 rounded-2xl p-5 space-y-4">
          {!selectedDar ? (
            <div className="h-96 flex flex-col items-center justify-center text-slate-400 text-center space-y-3">
              <div className="p-4 bg-slate-50 rounded-full inline-block text-slate-300">
                {activeSection === 'distribute' ? <Share2 className="w-10 h-10" /> : <RotateCcw className="w-10 h-10" />}
              </div>
              <h4 className="font-bold text-slate-700 text-sm">
                {lang === 'TH' ? 'เลือกใบอนุมัติ DAR จากแท็บด้านซ้ายก่อน' : 'Select an Approved Document from the registry'}
              </h4>
              <p className="text-xs text-slate-500 max-w-sm">
                {lang === 'TH' ? 'ระบบจะดึงทะเบียนแผนกที่ต้องการรับชุดรายงาน ดำเนินการออกลายเซ็นจดหมายแจกจ่าย/กู้คืนทันที' : 'Once clicked, you will access the list of departments with authorized paper copies.'}
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {/* Document mini stats banner */}
              <div className="p-4 bg-sky-50/60 border border-sky-200 rounded-2xl flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                <div className="space-y-1 info-block">
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] bg-emerald-600 text-white font-mono px-2 py-0.5 rounded-full font-bold">
                      {selectedDar.darNo}
                    </span>
                    <span className="text-xs text-slate-500 font-medium">Effective date formula: {selectedDar.dccChecklist?.effectiveDate || 'Calculated' }</span>
                  </div>
                  <h3 className="font-extrabold text-slate-900 text-base">
                    {selectedDar.documents[0]?.documentNo} : {selectedDar.documents[0]?.documentName}
                  </h3>
                  <p className="text-xs text-slate-500">
                    {lang === 'TH' ? 'ผู้มีอำนาจตรวจสอบ: ' : 'Authorized auditor: ' } <strong>{selectedDar.checkedBy?.name || 'Approved' }</strong> | มีผลบังคับใช้ (Effective Date): <strong>{selectedDar.dccChecklist?.effectiveDate || 'Within 7 days'}</strong>
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setShowDistEmailPicker(!showDistEmailPicker)}
                  className={`px-3.5 py-2 rounded-xl text-xs font-bold border transition-colors cursor-pointer whitespace-nowrap shrink-0 flex items-center gap-1.5 ${
                    showDistEmailPicker
                      ? 'bg-sky-600 text-white border-sky-600'
                      : 'bg-white text-sky-700 hover:bg-sky-100 border-sky-200'
                  }`}
                >
                  <Mail className="w-4 h-4" />
                  <span>
                    {lang === 'TH'
                      ? 'แจ้งเตือนเมล์ผู้ที่เกี่ยวข้อง'
                      : lang === 'JP'
                      ? '関係者へメール通知'
                      : 'Notify Stakeholders'}
                  </span>
                </button>
              </div>

              {showDistEmailPicker && (
                <StakeholderEmailPicker
                  allUsers={allUsers}
                  selectedUserIds={distEmailSelectedIds}
                  onChangeSelected={setDistEmailSelectedIds}
                  darContext={{
                    ...buildDarTemplateInputFromForm(selectedDar),
                    status: activeSection === 'distribute' ? 'Approved — Ready for Distribution' : 'Obsolete Copy Recall Notice',
                    details:
                      activeSection === 'distribute'
                        ? `มีผลบังคับใช้ (Effective Date): ${selectedDar.dccChecklist?.effectiveDate || 'ตามกำหนดระบบ'}`
                        : `กรุณาส่งคืนสำเนาเอกสารฉบับเดิมให้ DCC เพื่อดำเนินการเรียกคืน/ทำลาย`
                  }}
                  currentUser={currentUser}
                  lang={lang}
                  compact
                  onEmailDispatched={(info) => {
                    onEmailSent?.({
                      recipientCount: info.recipientCount,
                      darNo: selectedDar.darNo,
                      recipients: info.recipients,
                      timestamp: info.timestamp,
                      notifyUserIds: distEmailSelectedIds,
                      darFormSnapshot: {
                        ...selectedDar,
                        notifyUserIds: distEmailSelectedIds,
                        lastEmailSentAt: info.timestamp
                      },
                      mode: info.mode,
                      mailtoUrl: info.mailtoUrl
                    });
                  }}
                />
              )}

              {/* Distribute target matrix card selection lists */}
              <div className="space-y-3">
                <div className="flex justify-between items-center border-b border-slate-100 pb-2">
                  <span className="text-xs font-black text-slate-400 uppercase tracking-widest">
                    {activeSection === 'distribute' ? 'รายชื่อแผนกที่มีสิทธิ์การถือครองใบสำเนาควบคุม': 'รายการกู้คืนตามระเบียบทำลาย (Obsolete Copy recall list)'}
                  </span>
                  
                  <span className="text-[10px] bg-blue-50 text-blue-700 px-2 py-0.5 rounded font-bold">
                    QMS ISO Control: Level A4 & A3
                  </span>
                </div>

                {/* Filter and render target rows having A4/A3 > 0 */}
                <div className="space-y-2.5 max-h-[350px] overflow-y-auto pr-1">
                  {selectedDar.distributions?.filter(d => d.a4Qty > 0 || d.a3Qty > 0).map((dist) => {
                    const isSignTargetActive = activeSignTargetDept === dist.deptCode;
                    
                    return (
                      <div 
                        key={dist.deptCode}
                        className="p-4 border border-slate-200 rounded-xl hover:border-slate-300 transition-all flex flex-col md:flex-row md:items-center justify-between gap-4"
                      >
                        {/* Dept Badge & quantities */}
                        <div className="flex items-center gap-3.5">
                          <div className="w-12 h-12 bg-slate-900 text-white rounded-xl flex items-center justify-center font-extrabold shadow-sm tracking-tighter shrink-0 text-sm">
                            {dist.deptCode}
                          </div>
                          <div className="space-y-0.5">
                            <h4 className="font-bold text-slate-800 text-sm">{lang === 'TH' ? `ฝ่ายปฏิบัติการ ${dist.deptCode}` : `Division of ${dist.deptCode}`}</h4>
                            <div className="flex gap-2 text-xs text-slate-500 font-mono">
                              <span>A4 Copies: <strong className="text-slate-800 font-semibold">{dist.a4Qty}</strong></span>
                              <span>|</span>
                              <span>A3 Copies: <strong className="text-slate-800 font-semibold">{dist.a3Qty}</strong></span>
                            </div>
                          </div>
                        </div>

                        {/* Action buttons and signs visualizers */}
                        <div className="flex items-center gap-3 self-end md:self-center">
                          {activeSection === 'distribute' ? (
                            dist.status === 'distributed' ? (
                              <div className="text-right flex items-center gap-2">
                                <div className="space-y-0.5">
                                  <div className="text-xs font-bold text-emerald-600 flex items-center gap-1.5 justify-end">
                                    <CheckCircle className="w-4 h-4" />
                                    <span>{lang === 'TH' ? 'รับเอกสารแล้ว' : 'Distributed & Signed'}</span>
                                  </div>
                                  <span className="text-[10px] text-slate-400">เมื่อวันที่ {dist.receivedDate}</span>
                                </div>
                                {dist.receivedSign ? (
                                  <img 
                                    src={dist.receivedSign} 
                                    alt="Sign Receipt" 
                                    className="h-8 object-contain bg-slate-50 border border-slate-200 p-0.5 rounded" 
                                  />
                                ) : (
                                  <span className="text-[8px] bg-slate-100 p-1 text-slate-500 rounded text-center">Electronical OK</span>
                                )}
                              </div>
                            ) : (
                              <div className="flex gap-2">
                                {isSignTargetActive ? (
                                  <div className="fixed inset-0 bg-slate-900/40 flex items-center justify-center p-4 z-50">
                                    <div className="bg-white rounded-2xl p-5 max-w-sm w-full space-y-4">
                                      <h4 className="font-black text-slate-800 text-xs">Acknowledge signature receipt for: {dist.deptCode}</h4>
                                      <SignaturePad 
                                        lang={lang}
                                        translations={translations}
                                        savedProfileSignature={currentUser.signatureUrl}
                                        onSave={(img) => {
                                          onSaveUserSignature?.(img);
                                          executeSignReceipt(dist.deptCode, img);
                                        }}
                                      />
                                      <div className="text-right">
                                        <button 
                                          onClick={() => setActiveSignTargetDept(null)}
                                          className="text-xs text-slate-500"
                                        >
                                          Close
                                        </button>
                                      </div>
                                    </div>
                                  </div>
                                ) : (
                                  <div className="flex items-center gap-1.5">
                                    <button
                                      onClick={() => {
                                        if (currentUser.signatureUrl) {
                                          executeSignReceipt(dist.deptCode, currentUser.signatureUrl);
                                        } else {
                                          setActiveSignTargetDept(dist.deptCode);
                                        }
                                      }}
                                      className="px-3 py-1.5 bg-sky-600 hover:bg-sky-700 text-white rounded-lg text-[11px] font-bold flex items-center gap-1 transition-all cursor-pointer"
                                    >
                                      <Signature className="w-3.5 h-3.5" />
                                      {lang === 'TH'
                                        ? currentUser.signatureUrl ? 'ลงนามรับเอกสาร (อัตโนมัติ)' : 'รับสำเนาและลงลายเซ็น'
                                        : 'Acknowledge Receipt'}
                                    </button>
                                    {currentUser.signatureUrl && (
                                      <button
                                        type="button"
                                        onClick={() => setActiveSignTargetDept(dist.deptCode)}
                                        className="px-2 py-1.5 bg-white hover:bg-sky-50 text-sky-700 border border-sky-200 rounded-lg text-[10px] font-semibold cursor-pointer"
                                      >
                                        {lang === 'TH' ? 'วาดใหม่' : 'Edit'}
                                      </button>
                                    )}
                                  </div>
                                )}
                              </div>
                            )
                          ) : (
                            /* RECALL SECTION MODULE */
                            dist.status === 'recalled' ? (
                              <div className="text-right flex items-center gap-2">
                                <div className="space-y-0.5">
                                  <div className="text-xs font-bold text-indigo-600 flex items-center gap-1.5 justify-end">
                                    <XOctagon className="w-4 h-4 text-indigo-500" />
                                    <span>{lang === 'TH' ? 'เรียกคืนกู้ทำลายแล้ว' : 'Recalled & Blocked'}</span>
                                  </div>
                                  <span className="text-[10px] text-slate-400">เมื่อวันที่ {dist.returnDate}</span>
                                </div>
                                <img 
                                  src={dist.returnSign} 
                                  alt="Sign Return Lock" 
                                  className="h-8 object-contain bg-slate-100 border border-slate-200 p-0.5 rounded" 
                                />
                              </div>
                            ) : dist.status === 'distributed' ? (
                              <div>
                                {isSignTargetActive ? (
                                  <div className="fixed inset-0 bg-slate-900/40 flex items-center justify-center p-4 z-50">
                                    <div className="bg-white rounded-2xl p-5 max-w-sm w-full space-y-4">
                                      <h4 className="font-black text-slate-800 text-xs">Obsolete return document receipt: {dist.deptCode}</h4>
                                      <SignaturePad 
                                        lang={lang}
                                        translations={translations}
                                        savedProfileSignature={currentUser.signatureUrl}
                                        onSave={(img) => {
                                          onSaveUserSignature?.(img);
                                          executeSignRecall(dist.deptCode, img);
                                        }}
                                      />
                                      <div className="text-right">
                                        <button 
                                          onClick={() => setActiveSignTargetDept(null)}
                                          className="text-xs text-slate-500"
                                        >
                                          Close
                                        </button>
                                      </div>
                                    </div>
                                  </div>
                                ) : (
                                  <div className="flex items-center gap-1.5">
                                    <button
                                      onClick={() => {
                                        if (currentUser.signatureUrl) {
                                          executeSignRecall(dist.deptCode, currentUser.signatureUrl);
                                        } else {
                                          setActiveSignTargetDept(dist.deptCode);
                                        }
                                      }}
                                      className="px-3 py-1.5 bg-sky-700 hover:bg-sky-800 text-white rounded-lg text-[11px] font-bold flex items-center gap-1 transition-all cursor-pointer"
                                    >
                                      <RotateCcw className="w-3.5 h-3.5" />
                                      {lang === 'TH'
                                        ? currentUser.signatureUrl ? 'ลงนามเรียกคืน (อัตโนมัติ)' : 'ลงลายมือชื่อเรียกคืน'
                                        : 'Recall Copy'}
                                    </button>
                                    {currentUser.signatureUrl && (
                                      <button
                                        type="button"
                                        onClick={() => setActiveSignTargetDept(dist.deptCode)}
                                        className="px-2 py-1.5 bg-white hover:bg-sky-50 text-sky-700 border border-sky-200 rounded-lg text-[10px] font-semibold cursor-pointer"
                                      >
                                        {lang === 'TH' ? 'วาดใหม่' : 'Edit'}
                                      </button>
                                    )}
                                  </div>
                                )}
                              </div>
                            ) : (
                              <span className="text-xs text-slate-400">
                                {lang === 'TH' ? 'ยังไม่ได้ส่งมอบเอกสาร' : 'No copy issued yet'}
                              </span>
                            )
                          )}
                        </div>
                      </div>
                    );
                  })}

                  {selectedDar.distributions?.filter(d => d.a4Qty > 0 || d.a3Qty > 0).length === 0 && (
                    <div className="text-center py-10 text-slate-400 text-xs">
                      {lang === 'TH' ? 'เอกสารใบคำร้องนี้ไม่ได้ระบุแผนกแจกจ่าย (ฉบับถือครอง A4/A3 = 0)' : 'No distribution was designated'}
                    </div>
                  )}
                </div>
              </div>

              {/* Compliance banner details */}
              <div className="p-3.5 bg-indigo-50/50 border border-indigo-100 rounded-xl flex items-start gap-2.5 text-[11px] text-indigo-950">
                <ShieldCheck className="w-4 h-4 text-indigo-600 shrink-0 mt-0.5" />
                <p className="leading-relaxed">
                  <strong>ISO Audit Standard Memo:</strong> {lang === 'TH' ? 'เอกสารควบคุมฉบับจริง (ORIGINAL) และสำเนาแบบแจกจ่าย (Controlled copy) ต้องมีการยืนยันการรับเข้าไลน์ผลิต และเรียกคืนระบบแบบร่างรุ่นก่อนหน้าทุกครั้งเมื่อเริ่มใช้อย่างเป็นทางการ' : 'Original master sheets must possess registered copy indicators. Obsolete copy versions returned to DCC prevents usage in automotive assembly fields.'}
                </p>
              </div>

            </div>
          )}
        </div>
      </div>
    </div>
  );
}
