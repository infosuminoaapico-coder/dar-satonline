import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { 
  Plus, 
  Trash2, 
  FileCheck2, 
  FileText, 
  Printer, 
  Download, 
  Sparkles, 
  HelpCircle,
  Save,
  Send,
  Signature, 
  Lock,
  Mail,
  ChevronDown,
  ChevronUp
} from 'lucide-react';
import { DARForm, DocumentRow, DARObjective, DocumentType, DistributionRow } from '../types/dar';
import SignaturePad from './SignaturePad';
import StakeholderEmailPicker, {
  DAR_PORTAL_BASE_URL,
  buildBilingualDarEmailContent,
  buildEmailSignature,
  getBilingualStatusInfo
} from './StakeholderEmailPicker';
import { recordAuditEvent, createPrintLogInFirestore, compressSignatureDataUrl } from '../services/firebaseService';
import { createUniqueId, ensureUniqueItemIds } from '../utils/uniqueId';
import { dispatchDarEmail } from '../utils/emailClient';
import { safeApiFetchJson } from '../utils/apiClient';
import { appendLocalPrint } from '../utils/localPersistence';

export interface EmailDispatchedPayload {
  recipientCount: number;
  darNo: string;
  recipients?: string[];
  timestamp?: string;
  notifyUserIds?: string[];
  darFormSnapshot?: DARForm;
  mode?: 'smtp' | 'recorded' | 'mailto';
  mailtoUrl?: string;
}

interface DarFormViewProps {
  activeDar: DARForm | null;
  onSave: (dar: DARForm) => Promise<void> | void;
  lang: 'TH' | 'JP' | 'EN';
  translations: any;
  currentUser: any;
  allUsers: any[];
  setTab: (tab: string) => void;
  onEmailDispatched?: (info: EmailDispatchedPayload) => Promise<void> | void;
  onSaveUserSignature?: (dataUrl: string) => void;
}

const DEPARTMENTS_LIST = [
  'QMS', 'EMS', 'HR', 'GA', 'SF', 'AF', 'PCL', 'SAL', 'PUR', 'PE', 
  'PD', 'PD1', 'PD2', 'PD3', 'PD4', 'MT1', 'MT2', 'QA', 'QC', 'External'
];

export default function DarFormView({
  activeDar,
  onSave,
  lang,
  translations,
  currentUser,
  allUsers,
  setTab,
  onEmailDispatched,
  onSaveUserSignature
}: DarFormViewProps) {
  const t = translations[lang];

  // Form State
  const [draftId, setDraftId] = useState<string>(
    () => activeDar?.id || createUniqueId('dar')
  );
  const [isSavingForm, setIsSavingForm] = useState(false);
  const [darNo, setDarNo] = useState('');
  const [createdDate, setCreatedDate] = useState(new Date().toISOString().substring(0, 10));
  const [department, setDepartment] = useState(currentUser.department === 'IT Infrastructure' ? 'Production (PD)' : currentUser.department);
  const [section, setSection] = useState(currentUser.division || 'PD1');
  
  const [objective, setObjective] = useState<DARObjective>('new_register');
  const [objectiveOtherDetails, setObjectiveOtherDetails] = useState('');
  
  const [documentTypes, setDocumentTypes] = useState<DocumentType[]>(['work_instruction']);
  const [docTypeOtherDetails, setDocTypeOtherDetails] = useState('');
  
  // Document grid rows
  const [documents, setDocuments] = useState<DocumentRow[]>([
    {
      id: createUniqueId('row'),
      no: 1,
      documentNo: '',
      documentName: '',
      revision: '00',
      details: '',
      remark: ''
    }
  ]);

  // Attachments info
  const [hasHardCopy, setHasHardCopy] = useState(false);
  const [hardCopyQty, setHardCopyQty] = useState(0);
  const [hasSoftFile, setHasSoftFile] = useState(true);
  const [softFileLocation, setSoftFileLocation] = useState('\\\\SAT-100\\Sumino-aapico\\QMS\\01. DCC\\00. Doc Requested\\');

  // Related documents review checklist
  const [relatedDocs, setRelatedDocs] = useState({
    qm: false, qp: false, wi: false, sd: false, format: false, 
    controlPlan: false, pfmea: false, other: false
  });
  const [relatedDocsRemarks, setRelatedDocsRemarks] = useState('');

  // Distribution Matrix (20 departments)
  const [distributions, setDistributions] = useState<DistributionRow[]>(
    DEPARTMENTS_LIST.map(code => ({
      deptCode: code,
      a4Qty: 0,
      a3Qty: 0,
      status: 'none'
    }))
  );

  // Signatures State
  const [requesterSign, setRequesterSign] = useState<string | undefined>(currentUser.signatureUrl);
  const [requesterName, setRequesterName] = useState(currentUser.nameTh || currentUser.name);
  const [requesterDate, setRequesterDate] = useState(new Date().toISOString().substring(0, 10));
  
  const [checkingSign, setCheckingSign] = useState<string | undefined>(undefined);
  const [checkingName, setCheckingName] = useState('');
  const [checkingDate, setCheckingDate] = useState('');
  const [checkingComment, setCheckingComment] = useState('');

  // DCC checklist and final QMR approval variables
  const [dccChecked, setDccChecked] = useState(false);
  const [dccHasApproved, setDccHasApproved] = useState<'OK' | 'NG' | ''>('');
  const [dccIsNoCorrect, setDccIsNoCorrect] = useState<'OK' | 'NG' | ''>('');
  const [dccIsRevCorrect, setDccIsRevCorrect] = useState<'OK' | 'NG' | ''>('');
  const [dccReceiveDate, setDccReceiveDate] = useState('');
  const [dccEffectiveDate, setDccEffectiveDate] = useState('');
  const [dccDistributedDate, setDccDistributedDate] = useState('');
  const [dccMasterListDate, setDccMasterListDate] = useState('');
  const [dccRemark, setDccRemark] = useState('');

  const [qmrStatus, setQmrStatus] = useState<'Approved' | 'Not_Approved' | ''>('');
  const [qmrComment, setQmrComment] = useState('');
  const [qmrSign, setQmrSign] = useState<string | undefined>(undefined);
  const [qmrDate, setQmrDate] = useState('');

  // UI state
  const [activeSignTarget, setActiveSignTarget] = useState<'requester' | 'checker' | 'qmr' | null>(null);
  const [isAiLoading, setIsAiLoading] = useState(false);
  const [aiReportText, setAiReportText] = useState('');
  const [aiAnalysisTargetRowIndex, setAiAnalysisTargetRowIndex] = useState(0);

  // Stakeholder email selection state
  const [notifyUserIds, setNotifyUserIds] = useState<string[]>([]);
  const [lastEmailSentAt, setLastEmailSentAt] = useState<string | undefined>(undefined);
  const [showStakeholderPanel, setShowStakeholderPanel] = useState(false);

  // Load existing activeDar if writing/reviewing
  useEffect(() => {
    if (activeDar) {
      setDraftId(activeDar.id);
      setDarNo(activeDar.darNo);
      setCreatedDate(activeDar.createdDate);
      setDepartment(activeDar.department);
      setSection(activeDar.section);
      setObjective(activeDar.objective);
      setObjectiveOtherDetails(activeDar.objectiveOtherDetails || '');
      setDocumentTypes(activeDar.documentTypes);
      setDocTypeOtherDetails(activeDar.documentTypeOtherDetails || '');
      setDocuments(ensureUniqueItemIds(activeDar.documents || []));
      setHasHardCopy(activeDar.hasHardCopy);
      setHardCopyQty(activeDar.hardCopyQty);
      setHasSoftFile(activeDar.hasSoftFile);
      setSoftFileLocation(activeDar.softFileLocation);
      setRelatedDocs(activeDar.relatedDocs);
      setRelatedDocsRemarks(activeDar.relatedDocsRemarks || '');
      
      // Merge with 20-department default matrix
      const mergedDists = DEPARTMENTS_LIST.map(code => {
        const found = activeDar.distributions?.find(d => d.deptCode === code);
        return found || { deptCode: code, a4Qty: 0, a3Qty: 0, status: 'none' };
      });
      setDistributions(mergedDists);

      // Signatures mapping with automatic insertion of saved user signature when step is pending
      const todayStr = new Date().toISOString().substring(0, 10);
      const canAutoInsertRequester =
        !activeDar.requestedBy?.signUrl &&
        activeDar.status === 'draft' &&
        Boolean(currentUser.signatureUrl);

      setRequesterSign(
        activeDar.requestedBy?.signUrl ||
        (canAutoInsertRequester ? currentUser.signatureUrl : undefined)
      );
      setRequesterName(activeDar.requestedBy?.name || currentUser.nameTh || currentUser.name || '');
      setRequesterDate(activeDar.requestedBy?.date || todayStr);

      const canAutoInsertChecker =
        !activeDar.checkedBy?.signUrl &&
        (activeDar.status === 'pending_approval' || activeDar.status === 'rejected') &&
        (currentUser.role === 'Approver' || currentUser.role === 'Admin') &&
        Boolean(currentUser.signatureUrl);

      setCheckingSign(
        activeDar.checkedBy?.signUrl ||
        (canAutoInsertChecker ? currentUser.signatureUrl : undefined)
      );
      setCheckingName(
        activeDar.checkedBy?.name ||
        (canAutoInsertChecker ? (currentUser.nameTh || currentUser.name || '') : '')
      );
      setCheckingDate(
        activeDar.checkedBy?.date ||
        (canAutoInsertChecker ? todayStr : '')
      );
      setCheckingComment(activeDar.checkedBy?.comment || '');

      setDccChecked(activeDar.dccChecklist?.checked || false);
      setDccHasApproved(activeDar.dccChecklist?.hasApprovedDoc || '');
      setDccIsNoCorrect(activeDar.dccChecklist?.isNoCorrect || '');
      setDccIsRevCorrect(activeDar.dccChecklist?.isRevisionCorrect || '');
      setDccReceiveDate(activeDar.dccChecklist?.receiveDate || '');
      setDccEffectiveDate(activeDar.dccChecklist?.effectiveDate || '');
      setDccDistributedDate(activeDar.dccChecklist?.distributedDate || '');
      setDccMasterListDate(activeDar.dccChecklist?.masterListDate || '');
      setDccRemark(activeDar.dccChecklist?.dccRemark || '');

      const canAutoInsertQmr =
        !activeDar.qmrApproval?.signUrl &&
        activeDar.status === 'pending_qmr' &&
        (currentUser.role === 'QMR' || currentUser.role === 'Admin') &&
        Boolean(currentUser.signatureUrl);

      setQmrStatus(activeDar.qmrApproval?.status || '');
      setQmrComment(activeDar.qmrApproval?.comment || '');
      setQmrSign(
        activeDar.qmrApproval?.signUrl ||
        (canAutoInsertQmr ? currentUser.signatureUrl : undefined)
      );
      setQmrDate(
        activeDar.qmrApproval?.date ||
        (canAutoInsertQmr ? todayStr : '')
      );
      setNotifyUserIds(activeDar.notifyUserIds || []);
      setLastEmailSentAt(activeDar.lastEmailSentAt);
    } else {
      // Create new draft initialization
      setDraftId(createUniqueId('dar'));
      setDarNo('DAR-' + new Date().getFullYear() + '-' + String(Math.floor(Math.random() * 8999) + 1000));
      setCreatedDate(new Date().toISOString().substring(0, 10));
      setObjective('new_register');
      setDocumentTypes(['work_instruction']);
      setDocuments([
        {
          id: createUniqueId('row'),
          no: 1,
          documentNo: '',
          documentName: '',
          revision: '00',
          details: '',
          remark: ''
        }
      ]);
      setDistributions(
        DEPARTMENTS_LIST.map(code => ({
          deptCode: code,
          a4Qty: 0,
          a3Qty: 0,
          status: 'none'
        }))
      );
      setRequesterSign(currentUser.signatureUrl);
      setRequesterName(currentUser.nameTh || currentUser.name);
      setRequesterDate(new Date().toISOString().substring(0, 10));
      setDepartment(currentUser.department === 'IT Infrastructure' ? 'Production (PD)' : (currentUser.department || ''));
      setSection(currentUser.division || 'PD1');
      
      // Clear checking QMR fields
      setCheckingSign(undefined);
      setCheckingName('');
      setCheckingDate('');
      setCheckingComment('');
      setDccChecked(false);
      setQmrStatus('');
      setQmrSign(undefined);
      setAiReportText('');
      setNotifyUserIds([]);
      setLastEmailSentAt(undefined);
    }
  }, [activeDar, currentUser]);

  // Automatic calculation of effective date
  // "เมื่อบันทึก วันที่ขึ้นทะเบียน ระบบคำนวณ วันที่บังคับใช้ อัตโนมัติ"
  const handleReceiveDateChange = (val: string) => {
    setDccReceiveDate(val);
    if (val) {
      const d = new Date(val);
      d.setDate(d.getDate() + 7); // Registration plus 7 days formula
      setDccEffectiveDate(d.toISOString().substring(0, 10));
    }
  };

  // Add Row in Document Grid
  const addDocumentRow = () => {
    const newRow: DocumentRow = {
      id: createUniqueId('row'),
      no: documents.length + 1,
      documentNo: '',
      documentName: '',
      revision: '00',
      details: '',
      remark: ''
    };
    setDocuments([...documents, newRow]);
  };

  // Remove Row
  const removeDocumentRow = (id: string) => {
    if (documents.length <= 1) return;
    const filtered = documents.filter(d => d.id !== id).map((d, index) => ({
      ...d,
      no: index + 1
    }));
    setDocuments(filtered);
  };

  const handleDocumentChange = (id: string, key: keyof DocumentRow, value: any) => {
    setDocuments(documents.map(d => d.id === id ? { ...d, [key]: value } : d));
  };

  // Toggling type checkboxes
  const handleTypeCheckChange = (type: DocumentType) => {
    if (documentTypes.includes(type)) {
      setDocumentTypes(documentTypes.filter(t => t !== type));
    } else {
      setDocumentTypes([...documentTypes, type]);
    }
  };

  // Matrix edit helper
  const handleMatrixChange = (deptCode: string, field: 'a4Qty' | 'a3Qty', val: number) => {
    setDistributions(distributions.map(d => {
      if (d.deptCode === deptCode) {
        const qty = isNaN(val) ? 0 : val;
        const status = (qty > 0 || (field === 'a4Qty' ? d.a3Qty : d.a4Qty) > 0) ? 'pending' : 'none';
        return {
          ...d,
          [field]: qty,
          status
        };
      }
      return d;
    }));
  };

  const buildCompiledForm = (isSubmitting: boolean = false, emailSentAtOverride?: string): DARForm => ({
    id: activeDar?.id || draftId,
    darNo: darNo || 'DAR-TEMP-' + Date.now(),
    createdDate,
    department,
    section,
    draft: activeDar ? (isSubmitting ? false : activeDar.draft) : !isSubmitting,
    status: isSubmitting
      ? 'pending_approval'
      : activeDar?.status && activeDar.status !== 'draft'
      ? activeDar.status
      : 'draft',
    objective,
    objectiveOtherDetails,
    documentTypes,
    documentTypeOtherDetails: docTypeOtherDetails,
    documents,
    hasHardCopy,
    hardCopyQty,
    hasSoftFile,
    softFileLocation,
    relatedDocs,
    relatedDocsRemarks,
    distributions,
    requestedBy: {
      userId: activeDar?.requestedBy?.userId || currentUser.id,
      name: requesterName,
      nameEng: activeDar ? activeDar.requestedBy?.nameEng : (currentUser.nameEng || currentUser.username),
      signUrl: requesterSign,
      date: requesterDate
    },
    checkedBy: {
      userId: activeDar?.checkedBy?.userId || undefined,
      name: checkingName || activeDar?.checkedBy?.name || undefined,
      signUrl: checkingSign || activeDar?.checkedBy?.signUrl || undefined,
      date: checkingDate || activeDar?.checkedBy?.date || undefined,
      comment: checkingComment || activeDar?.checkedBy?.comment || undefined
    },
    dccChecklist: {
      userId: activeDar?.dccChecklist?.userId || undefined,
      checked: dccChecked,
      hasApprovedDoc: dccHasApproved,
      isNoCorrect: dccIsNoCorrect,
      isRevisionCorrect: dccIsRevCorrect,
      receiveDate: dccReceiveDate,
      effectiveDate: dccEffectiveDate,
      distributedDate: dccDistributedDate,
      masterListDate: dccMasterListDate,
      dccRemark
    },
    qmrApproval: {
      userId: activeDar?.qmrApproval?.userId || undefined,
      status: qmrStatus,
      comment: qmrComment,
      signUrl: qmrSign,
      date: qmrDate
    },
    notifyUserIds,
    lastEmailSentAt: emailSentAtOverride || lastEmailSentAt,
    printCount: activeDar?.printCount || 0,
    version: activeDar?.version || 1
  });

  // Save changes draft or submit state immediately to Firebase + local store
  const handleActionSaveDraft = async (isSubmitting: boolean = false) => {
    if (isSavingForm) return;
    setIsSavingForm(true);

    try {
      const nowIso = new Date().toISOString();
      const selectedRecipients =
        isSubmitting && notifyUserIds.length > 0
          ? allUsers.filter((u) => notifyUserIds.includes(u.id) && u.email)
          : [];
      const uniqueEmails = Array.from(new Set(selectedRecipients.map((u) => u.email.trim())));

      const compiledForm = buildCompiledForm(
        isSubmitting,
        uniqueEmails.length > 0 ? nowIso : undefined
      );

      // Save immediately to Firebase Firestore + backend backup
      await Promise.resolve(onSave(compiledForm));

      // Dispatch email using the currently logged-in user's email if stakeholders were ticked
      if (isSubmitting && uniqueEmails.length > 0) {
        const viewDocUrl = `${DAR_PORTAL_BASE_URL}?tab=dar_form&darNo=${encodeURIComponent(compiledForm.darNo)}`;
        const approvalUrl = `${DAR_PORTAL_BASE_URL}?tab=approval&darNo=${encodeURIComponent(compiledForm.darNo)}`;
        const emailContent = buildBilingualDarEmailContent({
          darContext: {
            darNo: compiledForm.darNo,
            docNo: documents[0]?.documentNo,
            docName: documents[0]?.documentName,
            status: compiledForm.status,
            details: documents[0]?.details,
            createdDate,
            department,
            section
          },
          currentUser,
          systemPortalUrl: DAR_PORTAL_BASE_URL,
          viewDocUrl,
          approvalUrl
        });

        const statusInfo = getBilingualStatusInfo(compiledForm.status);
        const senderDisplayName = currentUser.nameEng || currentUser.nameTh || currentUser.name || currentUser.username;

        try {
          const data = await dispatchDarEmail({
            recipients: uniqueEmails,
            recipientNames: selectedRecipients.map((u) => u.nameEng || u.nameTh || u.username),
            subject: emailContent.subject,
            message: emailContent.message,
            darNo: compiledForm.darNo,
            systemUrl: viewDocUrl,
            approvalUrl,
            portalUrl: DAR_PORTAL_BASE_URL,
            darDetails: {
              darNo: compiledForm.darNo,
              docNo: documents[0]?.documentNo || '-',
              docName: documents[0]?.documentName || '-',
              department: department || '-',
              section: section || '',
              deptLabel: [department, section].filter(Boolean).join(' / ') || '-',
              status: compiledForm.status,
              statusTh: statusInfo.th,
              statusEn: statusInfo.en,
              statusCombined: statusInfo.combined,
              badgeBg: statusInfo.badgeBg,
              badgeText: statusInfo.badgeText,
              badgeBorder: statusInfo.badgeBorder,
              details: documents[0]?.details || '-',
              createdDate,
              requestedByName: requesterName
            },
            sender: {
              id: currentUser.id,
              username: currentUser.username,
              role: currentUser.role,
              name: senderDisplayName,
              email: currentUser.email,
              department: currentUser.department,
              position: currentUser.position,
              signatureText: buildEmailSignature(currentUser)
            }
          });
          if (data.success) {
            await Promise.resolve(
              onEmailDispatched?.({
                recipientCount: data.recipientCount,
                darNo: compiledForm.darNo,
                recipients: data.recipients,
                timestamp: data.timestamp || nowIso,
                notifyUserIds,
                darFormSnapshot: compiledForm,
                mode: data.mode,
                mailtoUrl: data.mailtoUrl
              })
            );
            if (data.mode !== 'smtp' && data.mailtoUrl) {
              const anchor = document.createElement('a');
              anchor.href = data.mailtoUrl;
              anchor.style.display = 'none';
              document.body.appendChild(anchor);
              anchor.click();
              document.body.removeChild(anchor);
            }
          }
        } catch (err) {
          console.error('Auto email dispatch on submit failed:', err);
        }
      }

      // Audit trail log action
      const actionStr = isSubmitting ? 'Submit DAR Flow' : 'Create/Save DAR draft';
      const detailStr = isSubmitting
        ? `ส่งเอกสารหมายเลข ${compiledForm.darNo} (${documents[0]?.documentName || '-'}) เข้าสู่ขั้นตอนการอนุมัติ ISO`
        : `ทำการแก้ไขบันทึกแบบร่างเอกสาร ${compiledForm.darNo}`;

      const logEvent = {
        id: createUniqueId('log'),
        timestamp: new Date().toISOString(),
        userId: currentUser.id,
        username: currentUser.username,
        role: currentUser.role,
        action: actionStr,
        details: detailStr,
        ipAddress: '127.0.0.1'
      };

      recordAuditEvent(logEvent).catch(err => console.error(err));
    } finally {
      setIsSavingForm(false);
    }
  };

  // Perform Gemini Smart compliance audit review on document change text inputs!
  const triggerGeminiAnalysis = async (index: number) => {
    const docRow = documents[index];
    if (!docRow || !docRow.details) return;

    setIsAiLoading(true);
    setAiAnalysisTargetRowIndex(index);
    setAiReportText('');

    try {
      const result = await safeApiFetchJson<any>('/api/gemini/summarize', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          details: docRow.details,
          documentName: docRow.documentName,
          docNo: docRow.documentNo
        })
      });

      const resJson = result.data;
      if (result.ok && resJson?.summary) {
        setAiReportText(resJson.summary);
        if (resJson.suggestedRemark) {
          // Pre-populate some suggestions if needed, or DCC remark
          setDccRemark(resJson.suggestedRemark);
        }
      } else {
        setAiReportText('ไม่สามารถเรียกใช้ผู้ช่วยวิเคราะห์อัตโนมัติในโหมด Static Web ได้ (กรุณากรอกรายละเอียดการเปลี่ยนแปลงด้วยตนเอง)');
      }
    } catch (err) {
      console.error(err);
      setAiReportText('การเชื่อมต่อล้มเหลว กรุณาตั้งค่า API Key คอนเทนเนอร์ในแท็บ Settings เพื่อใช้บริการการประเมิน ISO');
    } finally {
      setIsAiLoading(false);
    }
  };

  const handlePrintDocument = () => {
    // Audit log print event
    const printEvent = {
      id: createUniqueId('print'),
      darId: activeDar?.id || 'new_dar',
      darNo: darNo || 'N/A',
      printedBy: currentUser.name + ` (${currentUser.role})`,
      printedByRole: currentUser.role,
      timestamp: new Date().toISOString(),
      reason: 'สั่งพิมพ์ใบ DAR และบันทึกจัดทำหลักฐานลายเซ็นควบคุม DCC'
    };

    appendLocalPrint(printEvent);
    createPrintLogInFirestore(printEvent).catch(err => console.error(err));

    safeApiFetchJson('/api/prints', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(printEvent)
    })
    .then(() => {
      return recordAuditEvent({
        id: createUniqueId('log'),
        timestamp: new Date().toISOString(),
        userId: currentUser.id,
        username: currentUser.username,
        role: currentUser.role,
        action: 'Print DAR Doc',
        details: `สั่งจัดเตรียมพิมพ์ / ส่งออกไฟล์เอกสารควบคุม หมายเลข ${darNo}`,
        ipAddress: '127.0.0.1'
      });
    })
    .then(() => {
      window.print();
    })
    .catch(err => {
      console.error(err);
      window.print();
    });
  };

  return (
    <div className="space-y-6">
      {/* Dynamic Action Ribbons */}
      <div className="flex justify-between items-center bg-white border border-slate-200 px-5 py-3 rounded-2xl no-print">
        <div className="flex items-center gap-3">
          <FileText className="w-5 h-5 text-blue-600" />
          <div>
            <h3 className="font-bold text-slate-800 text-sm">
              {activeDar ? `${t.formTitle} — ${darNo}` : t.darForm}
            </h3>
            <p className="text-[11px] text-slate-500">
              {activeDar 
                ? (lang === 'TH' ? 'กำลังตรวจสอบคิวงานอนุมัติ' : 'Observing workflow status')
                : (lang === 'TH' ? 'กรอกรายละเอียดคำร้องเพื่อขอดำเนินการ' : 'Register and fill document changes')}
            </p>
          </div>
        </div>

        <div className="flex gap-2">
          {/* Print controls limited to DCC and QMR as requested : "เฉพาะ DCC และ QMR เท่านั้นที่พิมพ์ได้" */}
          {(currentUser.role === 'DCC' || currentUser.role === 'QMR' || currentUser.role === 'Admin') ? (
            <button
              onClick={handlePrintDocument}
              className="px-3.5 py-1.5 border border-slate-200 hover:border-slate-300 hover:bg-slate-50 text-slate-705 text-xs font-semibold rounded-lg flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <Printer className="w-4 h-4 text-slate-500" />
              {lang === 'TH' ? 'พิมพ์ใบเสร็จควบคุม / PDF' : lang === 'JP' ? '管理印刷/PDF' : 'Print PDF'}
            </button>
          ) : (
            <div className="text-[10px] bg-slate-100 border border-slate-200 p-2 text-slate-500 rounded-lg max-w-[200px] flex items-center gap-1">
              <Lock className="w-3.5 h-3.5" />
              <span>DCC/QMR only printable</span>
            </div>
          )}

          <button
            disabled={isSavingForm}
            onClick={() => handleActionSaveDraft(false)}
            className="px-3.5 py-1.5 border border-slate-200 hover:border-slate-300 hover:bg-slate-50 disabled:opacity-50 text-slate-800 text-xs font-semibold rounded-lg flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <Save className="w-4 h-4 text-slate-600" />
            {lang === 'TH' ? 'บันทึกร่าง' : lang === 'JP' ? '下書き保存' : 'Save Draft'}
          </button>

          <button
            type="button"
            onClick={() => setShowStakeholderPanel(!showStakeholderPanel)}
            className={`px-3.5 py-1.5 border text-xs font-bold rounded-lg flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              showStakeholderPanel || notifyUserIds.length > 0
                ? 'bg-sky-50 border-sky-300 text-sky-800 hover:bg-sky-100'
                : 'border-sky-200 hover:bg-sky-50 text-sky-700'
            }`}
          >
            <Mail className="w-4 h-4 text-sky-600" />
            <span>
              {lang === 'TH'
                ? `แจ้งเตือนผู้เกี่ยวข้อง (${notifyUserIds.length})`
                : lang === 'JP'
                ? `関係者メール通知 (${notifyUserIds.length})`
                : `Notify Stakeholders (${notifyUserIds.length})`}
            </span>
            {showStakeholderPanel ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          </button>

          <button
            disabled={isSavingForm}
            onClick={() => handleActionSaveDraft(true)}
            className="px-4 py-1.5 bg-sky-600 hover:bg-sky-700 disabled:opacity-60 text-white text-xs font-bold rounded-lg flex items-center gap-1.5 transition-all shadow-md shadow-sky-500/10 cursor-pointer whitespace-nowrap shrink-0"
          >
            <Send className="w-4 h-4" />
            {isSavingForm
              ? (lang === 'TH' ? 'กำลังบันทึกลง Firebase...' : 'Saving...')
              : (lang === 'TH' ? 'ส่งขออนุมัติ' : lang === 'JP' ? '決裁申請' : 'Submit Approval')}
          </button>
        </div>
      </div>

      {/* Collapsible Stakeholder Email Notification Panel (No-Print) */}
      {showStakeholderPanel && (
        <div className="max-w-[820px] mx-auto no-print">
          <StakeholderEmailPicker
            allUsers={allUsers}
            selectedUserIds={notifyUserIds}
            onChangeSelected={setNotifyUserIds}
            darContext={{
              darNo,
              docNo: documents[0]?.documentNo,
              docName: documents[0]?.documentName,
              status: activeDar?.status || 'draft',
              details: documents[0]?.details,
              createdDate,
              department,
              section,
              objective,
              objectiveOtherDetails,
              documentTypes,
              documentTypeOtherDetails: docTypeOtherDetails,
              documents,
              hasHardCopy,
              hardCopyQty,
              hasSoftFile,
              softFileLocation,
              requestedByName: requesterName,
              requestedByDate: requesterDate,
              requesterSignUrl: requesterSign,
              checkedByName: checkingName,
              checkedByDate: checkingDate,
              checkingSignUrl: checkingSign,
              dccRemark,
              dccEffectiveDate,
              qmrStatus,
              qmrDate,
              qmrSignUrl: qmrSign
            }}
            currentUser={currentUser}
            lang={lang}
            compact
            onEmailDispatched={(info) => {
              setLastEmailSentAt(info.timestamp);
              const snapshot = buildCompiledForm(activeDar ? !activeDar.draft : false, info.timestamp);
              onEmailDispatched?.({
                recipientCount: info.recipientCount,
                darNo,
                recipients: info.recipients,
                timestamp: info.timestamp,
                notifyUserIds,
                darFormSnapshot: snapshot,
                mode: info.mode,
                mailtoUrl: info.mailtoUrl
              });
            }}
          />
        </div>
      )}

      {/* Dynamic exact A4 Portrait Print layout standard styles */}
      <style dangerouslySetInnerHTML={{ __html: `
        @media print {
          body {
            background-color: white !important;
            color: black !important;
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }
          #dar-print-sheet {
            max-width: 100% !important;
            width: 100% !important;
            padding: 0 !important;
            margin: 0 !important;
            border: none !important;
            box-shadow: none !important;
          }
          #dar-print-sheet > div {
            border: 1px solid black !important;
            padding: 12px !important;
            min-height: 1060px !important;
          }
          .no-print {
            display: none !important;
          }
          @page {
            size: A4 portrait;
            margin: 10mm 8mm;
          }
        }
      `}} />

      {/* Main Authentic Document Frame Container */}
      <div id="dar-print-sheet" className="relative bg-white border-2 border-slate-900 mx-auto max-w-[820px] w-full p-4 md:p-8 font-sans text-slate-900 shadow-xl overflow-hidden print:p-0 print:border-none print:shadow-none">
        
        {/* Absolute Background print watermarkers styling */}
        <div className="absolute inset-0 pointer-events-none flex flex-col items-center justify-center overflow-hidden opacity-[0.025] select-none print:opacity-[0.035] no-print-background">
          <div className="text-[140px] font-black tracking-widest text-[#0f172a] rotate-[-25deg] transform leading-none">
            CONTROLLED
          </div>
          <div className="text-[110px] font-black tracking-widest text-[#0f172a] rotate-[-25deg] transform leading-none mt-20">
            SUMINO QMS
          </div>
        </div>

        {/* Double-layered design accents matching premium enterprise paper sheets */}
        <div className="border border-slate-900 p-3 md:p-4 min-h-[1065px] space-y-4">
          
          {/* Header matrix Block: SUMINO logo - Action title - ORIGINAL badge */}
          <div className="grid grid-cols-12 border-b-2 border-slate-900 pb-4 gap-4 items-center">
            {/* Logo portion */}
            <div className="col-span-3 flex justify-center items-center h-full border-r border-slate-400 pr-2">
              <img 
                src="https://lh3.googleusercontent.com/d/1X6luiQjo_b3hIDTbldt0VPvOQWdwxtpO" 
                alt="SUMINO AAPICO Logo" 
                className="max-h-11 md:max-h-12 w-auto object-contain"
                referrerPolicy="no-referrer"
              />
            </div>
            {/* Title Portion */}
            <div className="col-span-6 text-center px-2">
              <h1 className="text-sm font-bold tracking-tight text-slate-900 leading-tight">แบบฟอร์มขอดำเนินการด้านเอกสาร</h1>
              <h2 className="text-xs font-bold text-slate-700 tracking-wide mt-0.5">Document Action Request (DAR)</h2>
            </div>
            {/* Stamp logo copy portion */}
            <div className="col-span-3 text-right">
              <div className="inline-block border-2 border-slate-900 px-3 py-1 text-[11px] font-black tracking-widest text-slate-900">
                ORIGINAL
              </div>
            </div>
          </div>

          {/* Department Metadata Details Form Row */}
          <div className="grid grid-cols-12 gap-3 pb-3 border-b border-slate-300 text-xs text-slate-900">
            <div className="col-span-5 flex items-center gap-1.5">
              <span className="font-bold shrink-0">แผนก/ฝ่ายที่ขอดำเนินการ:</span>
              <input 
                type="text" 
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                className="w-full bg-slate-50 border border-slate-300 rounded px-2 py-0.5" 
              />
            </div>
            <div className="col-span-3 flex items-center gap-1.5">
              <span className="font-bold shrink-0">Section:</span>
              <input 
                type="text" 
                value={section} 
                onChange={(e) => setSection(e.target.value)}
                className="w-full bg-slate-50 border border-slate-300 rounded px-2 py-0.5" 
              />
            </div>
            <div className="col-span-4 flex items-center justify-end gap-1.5">
              <span className="font-bold shrink-0 text-amber-900">DAR No. (DCC):</span>
              <span className="font-mono font-bold text-sm bg-slate-100 px-2.5 py-0.5 rounded border border-slate-300">{darNo}</span>
            </div>
          </div>

          {/* Objective Checkbox Matrix */}
          <div className="grid grid-cols-12 border-b border-slate-300 pb-3 gap-4">
            <div className="col-span-12">
              <h3 className="text-[11px] font-black text-slate-900 uppercase">
                วัตถุประสงค์ (Objective) ระบุวัตถุประสงค์เพียง 1 ข้อ <span className="font-normal text-slate-500 lowercase">(Choose Objective only 1 choice)</span>
              </h3>
            </div>
            <div className="col-span-12 grid grid-cols-2 md:grid-cols-4 gap-2 text-[11px]">
              {[
                { key: 'new_register', label: 'ขอจัดทำเอกสารใหม่/ขึ้นทะเบียน (New/Register)' },
                { key: 'revised', label: 'ขอแก้ไขเอกสาร (Revised)' },
                { key: 'cancelled', label: 'ขอยกเลิกใช้เอกสาร (Cancelled)' },
                { key: 'copy', label: 'ขอสำเนาเพิ่มเติม (Copy)' },
                { key: 'uncontrolled', label: 'ขอสำเนาไม่ควบคุม (Uncontrolled)' },
                { key: 'shredding', label: 'ขออนุมัติทำลาย (Shredding)' },
                { key: 'other', label: 'อื่นๆ (Other)' }
              ].map((obj) => (
                <label key={obj.key} className="flex items-center gap-2 cursor-pointer select-none">
                  <input 
                    type="radio" 
                    name="dar_objective"
                    checked={objective === obj.key}
                    onChange={() => setObjective(obj.key as DARObjective)}
                    className="rounded text-blue-600 focus:ring-blue-500 w-3.5 h-3.5"
                  />
                  <span>{obj.label}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Type of Document Checkbox Matrix */}
          <div className="grid grid-cols-12 border-b border-slate-300 pb-3 gap-4">
            <div className="col-span-12">
              <h3 className="text-[11px] font-black text-slate-900 uppercase">
                ประเภทเอกสาร (Type of Document) ระบุได้มากกว่า 1 ข้อ <span className="font-normal text-slate-500 lowercase">(can be choose more than 1 choice)</span>
              </h3>
            </div>
            <div className="col-span-12 grid grid-cols-3 md:grid-cols-5 gap-2 text-[11px]">
              {[
                { key: 'manual', label: 'Manual' },
                { key: 'procedure', label: 'Procedure' },
                { key: 'work_instruction', label: 'Work Instruction' },
                { key: 'support_document', label: 'Support Document' },
                { key: 'format', label: 'Format' },
                { key: 'external_document', label: 'External Document' },
                { key: 'pfmea', label: 'PFMEA' },
                { key: 'control_plan', label: 'Control plan' }
              ].map((type) => (
                <label key={type.key} className="flex items-center gap-2 cursor-pointer select-none">
                  <input 
                    type="checkbox" 
                    checked={documentTypes.includes(type.key as DocumentType)}
                    onChange={() => handleTypeCheckChange(type.key as DocumentType)}
                    className="rounded text-blue-600 focus:ring-blue-500 w-3.5 h-3.5"
                  />
                  <span>{type.label}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Authentic Document Log Grid Table List */}
          <div className="space-y-2.5">
            <div className="flex justify-between items-center no-print">
              <span className="text-[11px] font-black text-slate-800">เอกสารที่ต้องการขอดำเนินการ (TARGET DOCUMENTS MASTER MATRIX)</span>
              <button
                type="button"
                onClick={addDocumentRow}
                className="px-2 py-1 bg-slate-900 hover:bg-slate-800 text-white text-[10px] rounded flex items-center gap-1 font-bold cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                {t.addDocRow}
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full border-2 border-slate-800 text-[10px] table-fixed">
                <thead>
                  <tr className="bg-slate-100 border-b border-slate-800 text-center font-bold">
                    <th className="w-10 border-r border-slate-800 py-1.5">No.</th>
                    <th className="w-40 border-r border-slate-800">หมายเลขเอกสาร (Document No.)</th>
                    <th className="w-1/4 border-r border-slate-800">ชื่อเอกสาร (Document Name)</th>
                    <th className="w-16 border-r border-slate-800">Rev.</th>
                    <th className="w-1/3 border-r border-slate-800">รายละเอียดการแก้ไข/ยกเลิก/ทำลาย (Details)</th>
                    <th className="w-20 border-r border-slate-800">Remark</th>
                    <th className="w-12 text-center no-print"></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800">
                  {documents.map((row, idx) => (
                    <tr key={row.id} className="border-b border-slate-800">
                      <td className="text-center py-1 font-bold border-r border-slate-800 bg-slate-50">{row.no}</td>
                      <td className="p-1 border-r border-slate-800">
                        <input 
                          type="text" 
                          value={row.documentNo}
                          onChange={(e) => handleDocumentChange(row.id, 'documentNo', e.target.value)}
                          className="w-full bg-slate-50 border border-slate-200 rounded px-1 text-[10px]"
                          placeholder="WI-PD1-002"
                        />
                      </td>
                      <td className="p-1 border-r border-slate-800">
                        <input 
                          type="text" 
                          value={row.documentName}
                          onChange={(e) => handleDocumentChange(row.id, 'documentName', e.target.value)}
                          className="w-full bg-slate-50 border border-slate-200 rounded px-1 text-[10px]"
                          placeholder="ขั้นตอนทำงานเครื่องอบเชื่อม..."
                        />
                      </td>
                      <td className="p-1 border-r border-slate-800">
                        <input 
                          type="text" 
                          value={row.revision}
                          onChange={(e) => handleDocumentChange(row.id, 'revision', e.target.value)}
                          className="w-full bg-slate-50 border border-slate-200 rounded px-1 text-[10px] text-center"
                          placeholder="00"
                        />
                      </td>
                      <td className="p-1 border-r border-slate-800 relative">
                        <textarea 
                          value={row.details}
                          onChange={(e) => handleDocumentChange(row.id, 'details', e.target.value)}
                          className="w-full bg-slate-50 border border-slate-200 rounded px-1 text-[10px] min-h-[50px] resize-none pr-7"
                          placeholder="ลดจุดเชื่อมลง..."
                        />
                        {/* Gemini Assistant Microaction Trigger Button */}
                        {row.details.length > 5 && (
                          <button
                            type="button"
                            onClick={() => triggerGeminiAnalysis(idx)}
                            disabled={isAiLoading}
                            className="absolute right-2 top-2 p-1 bg-indigo-50 hover:bg-indigo-100 text-indigo-600 rounded-md border border-indigo-200 transition-all cursor-pointer shadow-sm z-10 no-print"
                          >
                            <Sparkles className="w-3.5 h-3.5 animate-pulse" />
                          </button>
                        )}
                      </td>
                      <td className="p-1 border-r border-slate-800">
                        <input 
                          type="text" 
                          value={row.remark}
                          onChange={(e) => handleDocumentChange(row.id, 'remark', e.target.value)}
                          className="w-full bg-slate-50 border border-slate-200 rounded px-1 text-[10px]"
                        />
                      </td>
                      <td className="p-1 text-center no-print">
                        {documents.length > 1 && (
                          <button
                            type="button"
                            onClick={() => removeDocumentRow(row.id)}
                            className="p-1 hover:bg-rose-50 text-rose-500 rounded cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Gemini AI Summary Response Overlay Panel */}
          {aiReportText && (
            <motion.div 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="p-4 bg-slate-50 border-2 border-indigo-200 rounded-xl space-y-2 shadow-sm no-print"
            >
              <div className="flex justify-between items-center text-xs font-black text-indigo-900 border-b border-indigo-100 pb-1.5">
                <div className="flex items-center gap-1">
                  <Sparkles className="w-4 h-4 text-indigo-500" />
                  <span>ISO 9001:2015 / IATF Impact Advisory (Gemini Smart QMS Auditing)</span>
                </div>
                <button
                  onClick={() => setAiReportText('')}
                  className="text-xs text-slate-400 hover:text-slate-600 font-bold"
                >
                  [Dismiss / ปิด]
                </button>
              </div>
              <p className="text-xs text-slate-700 leading-relaxed whitespace-pre-wrap whitespace-pre">
                {aiReportText}
              </p>
              <div className="text-[10px] bg-indigo-50 p-2 rounded-lg text-indigo-700 flex items-center justify-between">
                <div>
                  <span><strong>Suggested DCC Checklist Remark:</strong> "{dccRemark}"</span>
                </div>
                <button 
                  onClick={() => setDccRemark(dccRemark)}
                  className="px-2 py-0.5 bg-indigo-600 text-white rounded text-[9px] font-bold"
                >
                  Insert / ใช้คำนี้
                </button>
              </div>
            </motion.div>
          )}

          {/* File Attachments & Related review checklist */}
          <div className="grid grid-cols-12 gap-4 border-b border-slate-300 pb-3 text-[11px]">
            <div className="col-span-12 md:col-span-6 space-y-2">
              <h4 className="font-black text-slate-900 uppercase">เอกสารแนบ (Attached Files)</h4>
              <div className="space-y-1.5">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input 
                    type="checkbox" 
                    checked={hasHardCopy} 
                    onChange={() => setHasHardCopy(!hasHardCopy)}
                    className="rounded text-blue-600 focus:ring-blue-500 w-3.5 h-3.5"
                  />
                  <span>Hard copy จำนวน (Quantity) </span>
                  <input 
                    type="number" 
                    value={hardCopyQty} 
                    onChange={(e) => setHardCopyQty(parseInt(e.target.value) || 0)}
                    disabled={!hasHardCopy}
                    className="w-12 bg-slate-50 border border-slate-300 rounded text-center py-0.5" 
                  />
                  <span> ชุด (copies)</span>
                </label>
                
                <div className="flex flex-col gap-1">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input 
                      type="checkbox" 
                      checked={hasSoftFile} 
                      onChange={() => setHasSoftFile(!hasSoftFile)}
                      className="rounded text-blue-600 focus:ring-blue-500 w-3.5 h-3.5"
                    />
                    <span>Soft file วางที่ (Server IP):</span>
                  </label>
                  <input 
                    type="text" 
                    value={softFileLocation} 
                    onChange={(e) => setSoftFileLocation(e.target.value)}
                    disabled={!hasSoftFile}
                    className="w-full bg-slate-50 border border-slate-300 rounded px-2 py-1 font-mono text-[9px] mt-1 text-slate-600" 
                    placeholder="\\SAT-100\Sumino-aapico\QMS\01. DCC\00. Doc Requested\..."
                  />
                </div>
              </div>
            </div>

            <div className="col-span-12 md:col-span-6 space-y-2 border-t md:border-t-0 md:border-l border-slate-300 pt-3 md:pt-0 md:pl-4">
              <h4 className="font-black text-slate-900 uppercase">เอกสารเกี่ยวข้องที่ต้องทบทวน (Related reviewing)</h4>
              <p className="text-[10px] text-slate-500">Related document should be review as document request.</p>
              <div className="grid grid-cols-4 gap-1.5">
                {Object.keys(relatedDocs).map((key) => (
                  <label key={key} className="flex items-center gap-1.5 cursor-pointer uppercase font-bold text-[9px]">
                    <input 
                      type="checkbox" 
                      checked={(relatedDocs as any)[key]} 
                      onChange={() => setRelatedDocs({ ...relatedDocs, [key]: !(relatedDocs as any)[key] })}
                      className="rounded text-blue-600 focus:ring-blue-500 w-3.5 h-3.5"
                    />
                    <span>{key}</span>
                  </label>
                ))}
              </div>
              <input 
                type="text" 
                value={relatedDocsRemarks}
                onChange={(e) => setRelatedDocsRemarks(e.target.value)}
                className="w-full bg-slate-50 border border-slate-300 rounded px-2 py-1 text-[10px] mt-2" 
                placeholder="ระบุหมายเลขอ้างอิงที่ต้องแก้คู่ขนาน..."
              />
            </div>
          </div>

          {/* Distributions Matrix list of 20 departments: "แผนก/ฝ่าย ที่แจกจ่าย (Distribute concerns)" */}
          <div className="border-b border-slate-300 pb-3 space-y-1.5 overflow-hidden">
            <h4 className="text-[11px] font-black text-slate-900 uppercase">
              แผนก/ฝ่าย ที่แจกจ่าย (Distribute concerns) <span className="font-normal text-slate-500 lowercase">ระบุจำนวนเอกสารให้ตรงกับแผนกที่ต้องการแจกจ่าย (Add quantity for distribute in section blank)</span>
            </h4>
            
            <div className="w-full">
              <table className="w-full table-fixed border border-slate-800 text-[8px] border-collapse font-bold">
                <thead>
                  <tr className="bg-slate-100 divide-x divide-slate-850 border-b border-slate-800 text-center">
                    <th className="p-0.5 py-1 bg-slate-200 border-r border-slate-800 w-[64px] text-[7px] text-center font-bold">Section</th>
                    {DEPARTMENTS_LIST.map((d) => (
                      <th key={d} className="p-0.5 text-[7px] text-center font-extrabold">{d}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800 text-center">
                  {/* A4 QTY Row */}
                  <tr className="divide-x divide-slate-850">
                    <td className="p-0.5 font-extrabold text-slate-700 border-r border-slate-800 bg-slate-50 text-[7px] text-left pl-1">A4</td>
                    {distributions.map((d) => (
                      <td key={d.deptCode + '_a4'} className="p-0">
                        <input 
                          type="number" 
                          min="0"
                          value={d.a4Qty || ''}
                          onChange={(e) => handleMatrixChange(d.deptCode, 'a4Qty', parseInt(e.target.value) || 0)}
                          className="w-full min-w-0 h-5 border-0 text-center text-[8px] bg-slate-100/40 select-none focus:bg-amber-50 focus:ring-0 p-0" 
                        />
                      </td>
                    ))}
                  </tr>
                  
                  {/* A3 QTY Row */}
                  <tr className="divide-x divide-slate-850">
                    <td className="p-0.5 font-extrabold text-slate-700 border-r border-slate-800 bg-slate-50 text-[7px] text-left pl-1">A3</td>
                    {distributions.map((d) => (
                      <td key={d.deptCode + '_a3'} className="p-0">
                        <input 
                          type="number" 
                          min="0"
                          value={d.a3Qty || ''}
                          onChange={(e) => handleMatrixChange(d.deptCode, 'a3Qty', parseInt(e.target.value) || 0)}
                          className="w-full min-w-0 h-5 border-0 text-center text-[8px] bg-slate-100/40 select-none focus:bg-amber-50 focus:ring-0 p-0" 
                        />
                      </td>
                    ))}
                  </tr>

                  {/* Distribution Received Sign Row */}
                  <tr className="divide-x divide-slate-850 text-[6px] bg-slate-50/40">
                    <td className="p-0.5 border-r border-slate-800 bg-slate-50 text-slate-500 font-bold text-left pl-1 leading-tight">Received Sign</td>
                    {distributions.map((d) => (
                      <td key={d.deptCode + '_received'} className="p-0 text-center align-middle font-sans">
                        {d.receivedSign ? (
                          <div className="text-emerald-700 flex flex-col items-center justify-center leading-none py-0.5">
                            <span className="text-[7px] font-bold">✔</span>
                            <span className="text-[5px] text-slate-400 scale-90">{d.receivedDate?.substring(5)}</span>
                          </div>
                        ) : d.a4Qty > 0 || d.a3Qty > 0 ? (
                          <span className="text-[6px] text-amber-600 bg-amber-50/60 block font-normal scale-90 py-[1px]">Pnd</span>
                        ) : '-'}
                      </td>
                    ))}
                  </tr>

                  {/* Distribution Return Date Row (Recall) */}
                  <tr className="divide-x divide-slate-850 text-[6px] bg-slate-50/40">
                    <td className="p-0.5 border-r border-slate-800 bg-slate-50 text-slate-500 font-bold text-left pl-1 leading-tight">Return</td>
                    {distributions.map((d) => (
                      <td key={d.deptCode + '_return'} className="p-0 text-center align-middle font-sans">
                        {d.returnSign ? (
                          <div className="text-indigo-700 flex flex-col items-center justify-center leading-none py-0.5">
                            <span className="text-[7px] font-bold">↩</span>
                            <span className="text-[5px] text-slate-400 scale-90">{d.returnDate?.substring(5)}</span>
                          </div>
                        ) : d.receivedSign ? (
                          <span className="text-zinc-400 block text-[6px] scale-90 py-[1px]">-</span>
                        ) : '-'}
                      </td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          {/* Workflow approval boxes mimicking physical layouts */}
          <div className="grid grid-cols-12 border-2 border-slate-900 rounded-lg overflow-hidden text-[10px]">
            {/* 1. REQUESTED BY BLOCK */}
            <div className="col-span-12 md:col-span-3 border-b md:border-b-0 md:border-r border-slate-900 p-3 space-y-3 flex flex-col justify-between">
              <div>
                <h5 className="font-extrabold text-blue-900 uppercase border-b border-slate-200 pb-1 flex flex-col justify-start">
                  <span>Requested By ({t.requestedBy.split(' ')[0]})</span>
                  <span className="text-[10px] text-blue-800 font-mono mt-0.5 font-normal tracking-wide normal-case truncate">
                    ( {activeDar ? (activeDar.requestedBy?.nameEng || activeDar.requestedBy?.name || 'Requester') : (currentUser.nameEng || currentUser.name || 'Requester')} )
                  </span>
                </h5>
                <p className="text-[9px] text-slate-500 mt-1">ผู้จัดทำ/ยื่นเสนอเอกสาร</p>
              </div>

              <div className="py-2 flex flex-col items-center justify-center min-h-[60px] bg-slate-50 border border-dashed border-slate-200 rounded relative">
                {requesterSign ? (
                  <>
                    <img src={requesterSign} alt="Requester Sign" className="h-10 object-contain" />
                    <button
                      type="button"
                      onClick={() => setActiveSignTarget('requester')}
                      className="absolute top-1 right-1 px-1.5 py-0.5 text-[8px] font-bold bg-white/90 hover:bg-sky-50 text-sky-700 border border-sky-200 rounded no-print cursor-pointer"
                    >
                      {lang === 'TH' ? 'เปลี่ยน' : 'Edit'}
                    </button>
                  </>
                ) : (
                  <button
                    type="button"
                    onClick={() => setActiveSignTarget('requester')}
                    className="p-1 text-[10px] text-blue-600 hover:underline flex items-center gap-1 font-bold no-print"
                  >
                    <Signature className="w-3.5 h-3.5" />
                    ลงลายมือชื่อ (+)
                  </button>
                )}
              </div>

              <div className="space-y-1 mt-2 text-slate-700">
                <div className="flex gap-1">
                  <span className="font-bold">Name:</span>
                  <input 
                    type="text" 
                    value={requesterName}
                    onChange={(e) => setRequesterName(e.target.value)}
                    className="w-full bg-slate-50 border-b border-slate-300 font-medium px-1 focus:outline-none" 
                  />
                </div>
                <div className="flex gap-1">
                  <span className="font-bold">Date:</span>
                  <input 
                    type="date" 
                    value={requesterDate}
                    onChange={(e) => setRequesterDate(e.target.value)}
                    className="w-full bg-slate-50 font-mono text-[9px]" 
                  />
                </div>
              </div>
            </div>

            {/* 2. CHECKED BY BLOCK */}
            <div className="col-span-12 md:col-span-3 border-b md:border-b-0 md:border-r border-slate-900 p-3 space-y-3 flex flex-col justify-between">
              <div>
                <h5 className="font-extrabold text-indigo-900 uppercase border-b border-slate-200 pb-1">
                  Checked By (หัวหน้าแผนก)
                </h5>
                <p className="text-[9px] text-slate-500 mt-1">ผู้ตรวจทานความถูกต้องแผนร้องขอ</p>
              </div>

              <div className="py-2 flex flex-col items-center justify-center min-h-[60px] bg-slate-50 border border-dashed border-slate-200 rounded relative">
                {checkingSign ? (
                  <>
                    <img src={checkingSign} alt="Checker Sign" className="h-10 object-contain" />
                    {(currentUser.role === 'Approver' || currentUser.role === 'Admin') && (
                      <button
                        type="button"
                        onClick={() => setActiveSignTarget('checker')}
                        className="absolute top-1 right-1 px-1.5 py-0.5 text-[8px] font-bold bg-white/90 hover:bg-sky-50 text-sky-700 border border-sky-200 rounded no-print cursor-pointer"
                      >
                        {lang === 'TH' ? 'เปลี่ยน' : 'Edit'}
                      </button>
                    )}
                  </>
                ) : (
                  <button
                    type="button"
                    disabled={currentUser.role !== 'Approver' && currentUser.role !== 'Admin'}
                    onClick={() => {
                      if (currentUser.role === 'Approver' || currentUser.role === 'Admin') {
                        setActiveSignTarget('checker');
                      }
                    }}
                    className="p-1 text-[10px] disabled:opacity-50 text-indigo-600 hover:underline flex items-center gap-1 font-bold no-print"
                  >
                    <Signature className="w-3.5 h-3.5" />
                    {currentUser.role === 'Approver' || currentUser.role === 'Admin' ? 'ลงนามผู้ตรวจ (+)' : 'สิทธิ์ผู้อนุมัติร่วม'}
                  </button>
                )}
              </div>

              <div className="space-y-1 text-slate-700">
                <input 
                  type="text" 
                  placeholder="ความเห็นหัวหน้า..."
                  value={checkingComment}
                  onChange={(e) => setCheckingComment(e.target.value)}
                  disabled={currentUser.role !== 'Approver' && currentUser.role !== 'Admin'}
                  className="w-full bg-slate-50 border border-slate-200 text-[10px] p-1 rounded focus:outline-none focus:ring-1 focus:ring-indigo-500"
                />
                <div className="flex gap-1 pt-1">
                  <span className="font-bold">Name:</span>
                  <input 
                    type="text" 
                    value={checkingName}
                    onChange={(e) => setCheckingName(e.target.value)}
                    disabled={currentUser.role !== 'Approver' && currentUser.role !== 'Admin'}
                    className="w-full bg-slate-50 border-b border-indigo-200 font-medium px-1 focus:outline-none" 
                  />
                </div>
                <div className="flex gap-1">
                  <span className="font-bold">Date:</span>
                  <input 
                    type="date" 
                    value={checkingDate}
                    onChange={(e) => setCheckingDate(e.target.value)}
                    disabled={currentUser.role !== 'Approver' && currentUser.role !== 'Admin'}
                    className="w-full bg-slate-50 font-mono text-[9px]" 
                  />
                </div>
              </div>
            </div>

            {/* 3. DCC CHECKLIST VERIFICATION FIELD */}
            <div className="col-span-12 md:col-span-3 border-b md:border-b-0 md:border-r border-slate-900 p-3 space-y-2 flex flex-col justify-between">
              <div>
                <h5 className="font-extrabold text-[#0369a1] uppercase border-b border-slate-200 pb-1">
                  สำหรับ DCC Checklist (For DCC)
                </h5>
                <p className="text-[8px] text-slate-400">DCC Compliance Check lists</p>
              </div>

              {/* Checklist inputs */}
              <div className="space-y-1 text-[9px] text-slate-800">
                <div className="flex items-center justify-between gap-1">
                  <span className="truncate max-w-[110px]">1. มีผู้อนุมัติเอกสาร</span>
                  <div className="flex gap-1">
                    {['OK', 'NG'].map(chk => (
                      <button
                        key={chk}
                        type="button"
                        disabled={currentUser.role !== 'DCC' && currentUser.role !== 'Admin'}
                        onClick={() => setDccHasApproved(chk as any)}
                        className={`px-1 py-0.5 rounded text-[8px] font-bold ${dccHasApproved === chk ? (chk === 'OK' ? 'bg-green-600 text-white' : 'bg-red-600 text-white') : 'bg-slate-100 text-slate-600'}`}
                      >
                        {chk}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex items-center justify-between gap-1">
                  <span className="truncate max-w-[110px]">2. หมายเลขถูกต้อง</span>
                  <div className="flex gap-1">
                    {['OK', 'NG'].map(chk => (
                      <button
                        key={chk}
                        type="button"
                        disabled={currentUser.role !== 'DCC' && currentUser.role !== 'Admin'}
                        onClick={() => setDccIsNoCorrect(chk as any)}
                        className={`px-1 py-0.5 rounded text-[8px] font-bold ${dccIsNoCorrect === chk ? (chk === 'OK' ? 'bg-green-600 text-white' : 'bg-red-600 text-white') : 'bg-slate-100 text-slate-600'}`}
                      >
                        {chk}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex items-center justify-between gap-1">
                  <span className="truncate max-w-[110px]">3. Revision ถูกต้อง</span>
                  <div className="flex gap-1">
                    {['OK', 'NG'].map(chk => (
                      <button
                        key={chk}
                        type="button"
                        disabled={currentUser.role !== 'DCC' && currentUser.role !== 'Admin'}
                        onClick={() => setDccIsRevCorrect(chk as any)}
                        className={`px-1 py-0.5 rounded text-[8px] font-bold ${dccIsRevCorrect === chk ? (chk === 'OK' ? 'bg-green-600 text-white' : 'bg-red-600 text-white') : 'bg-slate-100 text-slate-600'}`}
                      >
                        {chk}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* DCC Specific dates with Auto calculation */}
              <div className="space-y-1 pt-1.5 border-t border-slate-200 text-slate-700">
                <div className="flex flex-col gap-0.5">
                  <span className="font-bold text-[8px]">รับเอกสาร (Receive date):</span>
                  <input 
                    type="date" 
                    value={dccReceiveDate}
                    onChange={(e) => handleReceiveDateChange(e.target.value)}
                    disabled={currentUser.role !== 'DCC' && currentUser.role !== 'Admin'}
                    className="w-full bg-slate-100 text-[8px] font-mono rounded px-1" 
                  />
                </div>

                <div className="flex flex-col gap-0.5 bg-blue-50 p-1 rounded border border-blue-105">
                  <span className="font-bold text-[8px] text-blue-900">มีผลบังคับใช้ (Effective Date):</span>
                  <span className="font-mono text-[9px] text-[#1e3a8a] font-extrabold">{dccEffectiveDate || 'Auto: Receive + 7 Days'}</span>
                </div>

                <input 
                  type="text" 
                  placeholder="DCC Remark..."
                  value={dccRemark}
                  onChange={(e) => setDccRemark(e.target.value)}
                  disabled={currentUser.role !== 'DCC' && currentUser.role !== 'Admin'}
                  className="w-full bg-slate-50 border border-slate-200 text-[8px] p-0.5 rounded focus:outline-none"
                />
              </div>
            </div>

            {/* 4. APPROVAL BY QMR RECORD BAR */}
            <div className="col-span-12 md:col-span-3 p-3 space-y-3 flex flex-col justify-between bg-slate-50/50">
              <div>
                <h5 className="font-extrabold text-rose-900 uppercase border-b border-slate-200 pb-1">
                  Approval by QMR (การอนุมัติ)
                </h5>
                <p className="text-[8px] text-slate-400">สิทธิ์อำนาจการแต่งตั้งระบบ ISO</p>
              </div>

              {/* QMR radio selectors */}
              <div className="space-y-1.5 pt-1 text-[9px]">
                <label className="flex items-center gap-1.5 cursor-pointer">
                  <input 
                    type="radio" 
                    name="qmr_status_check"
                    checked={qmrStatus === 'Approved'}
                    onChange={() => setQmrStatus('Approved')}
                    disabled={currentUser.role !== 'QMR' && currentUser.role !== 'Admin'}
                    className="text-emerald-600 focus:ring-emerald-500 w-3 h-3"
                  />
                  <span className="font-bold text-emerald-800">Approved to register</span>
                </label>
                <label className="flex items-center gap-1.5 cursor-pointer">
                  <input 
                    type="radio" 
                    name="qmr_status_check"
                    checked={qmrStatus === 'Not_Approved'}
                    onChange={() => setQmrStatus('Not_Approved')}
                    disabled={currentUser.role !== 'QMR' && currentUser.role !== 'Admin'}
                    className="text-rose-600 focus:ring-rose-500 w-3 h-3"
                  />
                  <span className="font-bold text-rose-800">Not Approved</span>
                </label>
              </div>

              {/* QMR signature */}
              <div className="py-1 bg-slate-100 border border-slate-200 rounded min-h-[50px] flex items-center justify-center relative">
                {qmrSign ? (
                  <>
                    <img src={qmrSign} alt="QMR Sign" className="h-10 object-contain" />
                    {(currentUser.role === 'QMR' || currentUser.role === 'Admin') && (
                      <button
                        type="button"
                        onClick={() => setActiveSignTarget('qmr')}
                        className="absolute top-1 right-1 px-1.5 py-0.5 text-[8px] font-bold bg-white/90 hover:bg-sky-50 text-sky-700 border border-sky-200 rounded no-print cursor-pointer"
                      >
                        {lang === 'TH' ? 'เปลี่ยน' : 'Edit'}
                      </button>
                    )}
                  </>
                ) : (
                  <button
                    type="button"
                    disabled={currentUser.role !== 'QMR' && currentUser.role !== 'Admin'}
                    onClick={() => {
                      if (currentUser.role === 'QMR' || currentUser.role === 'Admin') {
                        setActiveSignTarget('qmr');
                      }
                    }}
                    className="p-1 text-[10px] disabled:opacity-50 text-rose-600 hover:underline flex items-center gap-1 font-bold no-print"
                  >
                    <Signature className="w-3.5 h-3.5" />
                    {currentUser.role === 'QMR' || currentUser.role === 'Admin' ? 'คลิกลงนามอนุมัติ (+)' : 'สิทธิ์ตัวแทน QMR'}
                  </button>
                )}
              </div>

              <div className="space-y-1 text-slate-700">
                <input 
                  type="text" 
                  placeholder="เหตุผลที่ไม่悦อนุมัติ..."
                  value={qmrComment}
                  onChange={(e) => setQmrComment(e.target.value)}
                  disabled={currentUser.role !== 'QMR' && currentUser.role !== 'Admin'}
                  className="w-full bg-slate-50 border border-slate-200 text-[8px] p-0.5 rounded focus:outline-none"
                />
                <div className="flex gap-1 text-[8px]">
                  <span className="font-bold">Date:</span>
                  <input 
                    type="date" 
                    value={qmrDate}
                    onChange={(e) => setQmrDate(e.target.value)}
                    disabled={currentUser.role !== 'QMR' && currentUser.role !== 'Admin'}
                    className="w-full bg-slate-100 font-mono text-[8px]" 
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Warnings and memo block matching QMS ISO bottom section */}
          <div className="border border-slate-300 p-2 text-[8px] text-slate-500 space-y-1 select-none leading-relaxed">
            <p><strong>หมายเหตุ :</strong> ต้องส่งเอกสารฉบับเก่าที่ได้รับการแก้ไข/ยกเลิก คืนศูนย์ควบคุมเอกสารทุกครั้ง (Please return old documents to DCC)</p>
            <p><strong>Soft file :</strong> เมื่อกระทำการลงทะเบียนแล้วจะถูกย้ายระบบแยกโฟลเดอร์ตามประเภทฝ่ายงาน ณ เซิร์ฟเวอร์หลัก (\\\\SAT-100\\Sumino-aapico\\QMS\\01. DCC)</p>
            <p><strong>มีผลบังคับใช้ (Effective Date) :</strong> มีผลสัมฤทธิ์นับจากวันที่ QMR ทำการลงนามอนุมัติไม่เกิน 2 วันทำการถัดไป เว้นแต่ระบุข้อกำหนดเร่งด่วนในการประยุกต์หน้างาน</p>
            <div className="flex justify-between text-[7px] text-slate-400 font-mono mt-2 pt-1 border-t border-slate-100">
              <span>SUMINO AAPICO CO., LTD. — F-QMS-001 Rev.05</span>
              <span>Effective date: 5-Oct-2023</span>
            </div>
          </div>

        </div>
      </div>

      {/* Signature Modal popup block */}
      {activeSignTarget && (
        <div className="fixed inset-0 bg-slate-950/60 flex items-center justify-center p-4 z-50 no-print animate-fade-in">
          <div className="bg-white rounded-3xl overflow-hidden shadow-2xl max-w-md w-full p-6 space-y-4">
            <div className="flex justify-between items-center border-b border-slate-100 pb-3">
              <h4 className="font-extrabold text-slate-800 text-sm flex items-center gap-2">
                <Signature className="w-5 h-5 text-indigo-600" />
                <span>ลงลายมือชื่อสำหรับช่อง: {activeSignTarget === 'requester' ? 'ผู้จดทำ/ผู้ร้องขอ' : activeSignTarget === 'checker' ? 'หัวหน้าตรวจสอบ' : 'ผู้มีอำนาจอนุมัติ (QMR)'}</span>
              </h4>
              <button 
                onClick={() => setActiveSignTarget(null)}
                className="text-slate-400 hover:text-slate-600 font-bold"
              >
                [ปิด x]
              </button>
            </div>

            <SignaturePad 
              lang={lang}
              translations={translations}
              defaultName={activeSignTarget === 'requester' ? requesterName : activeSignTarget === 'checker' ? checkingName : (currentUser.nameEng || currentUser.name)}
              savedProfileSignature={currentUser.signatureUrl}
              onSave={async (rawDataUrl) => {
                const compressed = await compressSignatureDataUrl(rawDataUrl);
                if (activeSignTarget === 'requester') {
                  setRequesterSign(compressed);
                  setRequesterDate(new Date().toISOString().substring(0, 10));
                } else if (activeSignTarget === 'checker') {
                  setCheckingSign(compressed);
                  setCheckingDate(new Date().toISOString().substring(0, 10));
                  setCheckingName(currentUser.nameTh || currentUser.name);
                } else if (activeSignTarget === 'qmr') {
                  setQmrSign(compressed);
                  setQmrDate(new Date().toISOString().substring(0, 10));
                }
                onSaveUserSignature?.(compressed);
                setActiveSignTarget(null);
              }}
            />
          </div>
        </div>
      )}
    </div>
  );
}
