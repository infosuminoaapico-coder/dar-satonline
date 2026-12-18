import React, { useState, useEffect, useMemo } from 'react';
import {
  Mail,
  Search,
  Send,
  CheckSquare,
  Square,
  Users,
  CheckCircle2,
  AlertCircle,
  ExternalLink,
  RotateCcw,
  Loader2,
  Eye,
  Edit3,
  FileText,
  LogIn
} from 'lucide-react';
import { User, DARObjective, DocumentType, DocumentRow } from '../types/dar';
import { DarTemplateImageInput } from '../utils/darTemplateImage';
import { dispatchDarEmail, buildMailtoUrl } from '../utils/emailClient';

export const DAR_PORTAL_BASE_URL = 'https://dar-sat-online.netlify.app/';

export function getBilingualStatusInfo(status?: string): {
  th: string;
  en: string;
  combined: string;
  badgeBg: string;
  badgeText: string;
  badgeBorder: string;
} {
  switch (status) {
    case 'draft':
      return {
        th: 'แบบร่าง (ยังไม่ส่งอนุมัติ)',
        en: 'Draft',
        combined: 'แบบร่าง / Draft',
        badgeBg: '#f1f5f9',
        badgeText: '#334155',
        badgeBorder: '#cbd5e1'
      };
    case 'pending_approval':
      return {
        th: 'รอหัวหน้าแผนกตรวจสอบ / อนุมัติ',
        en: 'Pending Dept. Approval',
        combined: 'รอหัวหน้าแผนกอนุมัติ / Pending Approval',
        badgeBg: '#e0f2fe',
        badgeText: '#0369a1',
        badgeBorder: '#7dd3fc'
      };
    case 'pending_dcc':
      return {
        th: 'รอ DCC ตรวจสอบเอกสาร',
        en: 'Pending DCC Verification',
        combined: 'รอ DCC ตรวจสอบ / Pending DCC',
        badgeBg: '#eef2ff',
        badgeText: '#4338ca',
        badgeBorder: '#c7d2fe'
      };
    case 'pending_qmr':
      return {
        th: 'รอ QMR อนุมัติขั้นสุดท้าย',
        en: 'Pending QMR Final Approval',
        combined: 'รอ QMR อนุมัติ / Pending QMR',
        badgeBg: '#fef3c7',
        badgeText: '#b45309',
        badgeBorder: '#fde68a'
      };
    case 'approved':
      return {
        th: 'อนุมัติประกาศใช้แล้ว',
        en: 'Approved & Effective',
        combined: 'อนุมัติแล้ว / Approved',
        badgeBg: '#d1fae5',
        badgeText: '#047857',
        badgeBorder: '#6ee7b7'
      };
    case 'rejected':
      return {
        th: 'ส่งคืนแก้ไข',
        en: 'Returned for Revision',
        combined: 'ส่งคืนแก้ไข / Rejected',
        badgeBg: '#ffe4e6',
        badgeText: '#be123c',
        badgeBorder: '#fda4af'
      };
    case 'not_approved':
      return {
        th: 'ไม่อนุมัติ',
        en: 'Not Approved',
        combined: 'ไม่อนุมัติ / Not Approved',
        badgeBg: '#ffe4e6',
        badgeText: '#9f1239',
        badgeBorder: '#fda4af'
      };
    default:
      return {
        th: status || 'รอดำเนินการ',
        en: status || 'Pending',
        combined: status || 'Pending',
        badgeBg: '#e0f2fe',
        badgeText: '#0369a1',
        badgeBorder: '#bae6fd'
      };
  }
}

export function buildEmailSignature(user: User): string {
  const displayName = user.nameEng || user.nameTh || user.name || user.username || 'QMS Staff';
  const email = user.email || 'qms-dcc@suminoaapico.com';
  const isYenrudee =
    (user.username || '').toUpperCase() === 'SAT0325' ||
    email.toLowerCase().startsWith('yenrud');

  if (isYenrudee) {
    return `Best Regards,
Yenrudee Buaphorn (Yenly)
(${user.department || 'QA'}/${user.position || 'QMS'})
SUMINO AAPICO (Thailand) CO., LTD.
700/706 Moo.3 T. Ban-Kao A. Panthong, Chonburi 20160
Tel: 038-447628-31 Ext.128 | Mobile: +66 (0)86 867 9507
Email: ${email}`;
  }

  const roleLine =
    [user.position, user.department].filter(Boolean).join(' / ') || user.role || 'QMS Portal User';
  return `Best Regards,
${displayName}
(${roleLine})
SUMINO AAPICO (Thailand) CO., LTD.
700/706 Moo.3 T. Ban-Kao A. Panthong, Chonburi 20160
Email: ${email}`;
}

export interface DarEmailContext extends DarTemplateImageInput {
  darNo?: string;
  docNo?: string;
  docName?: string;
  status?: string;
  details?: string;
  createdDate?: string;
  department?: string;
  section?: string;
  objective?: DARObjective;
  objectiveOtherDetails?: string;
  documentTypes?: DocumentType[];
  documentTypeOtherDetails?: string;
  documents?: DocumentRow[];
}

export function buildBilingualDarEmailContent(params: {
  darContext?: DarEmailContext;
  currentUser: User;
  systemPortalUrl?: string;
  viewDocUrl?: string;
  approvalUrl?: string;
}): { subject: string; message: string } {
  const { darContext, currentUser } = params;
  const darNo = darContext?.darNo || 'DAR-PENDING';
  const docNo = darContext?.docNo || darContext?.documents?.[0]?.documentNo || '-';
  const docName = darContext?.docName || darContext?.documents?.[0]?.documentName || '-';
  const deptLabel = [darContext?.department, darContext?.section].filter(Boolean).join(' / ') || '-';
  const statusInfo = getBilingualStatusInfo(darContext?.status || 'pending_approval');
  const details = darContext?.details || darContext?.documents?.[0]?.details || '-';

  const systemPortalUrl = params.systemPortalUrl || DAR_PORTAL_BASE_URL;
  const viewDocUrl =
    params.viewDocUrl ||
    (darNo && darNo !== 'DAR-PENDING'
      ? `${DAR_PORTAL_BASE_URL}?tab=dar_form&darNo=${encodeURIComponent(darNo)}`
      : DAR_PORTAL_BASE_URL);
  const approvalUrl =
    params.approvalUrl ||
    (darNo && darNo !== 'DAR-PENDING'
      ? `${DAR_PORTAL_BASE_URL}?tab=approval&darNo=${encodeURIComponent(darNo)}`
      : `${DAR_PORTAL_BASE_URL}?tab=approval`);

  const docLabel = docNo && docNo !== '-' ? ` — ${docNo}` : '';
  const subject = `[SUMINO AAPICO QMS] แจ้งเตือนคำร้องขอเอกสาร / DAR Notification: ${darNo}${docLabel}`;

  const message = `เรียน ผู้ที่เกี่ยวข้องทุกท่าน / Dear All Stakeholders,

ระบบควบคุมเอกสารคุณภาพ QMS (SUMINO AAPICO DAR Online) ขอแจ้งข้อมูลคำร้องขอดำเนินการด้านเอกสาร ดังนี้ครับ/ค่ะ:

------------------------------------------------------------
ข้อมูลคำร้อง / Document Action Request (DAR) Summary
------------------------------------------------------------
• เลขที่คำร้อง (DAR No.)      : ${darNo}
• หมายเลขเอกสาร (Document No.) : ${docNo}
• ชื่อเอกสาร (Document Name)   : ${docName}
• ฝ่าย / แผนก (Dept / Section) : ${deptLabel}
• สถานะปัจจุบัน (Current Status): ${statusInfo.combined}
• รายละเอียด (Details)         : ${details}

------------------------------------------------------------
ลิงก์ดำเนินการ / Quick Actions
------------------------------------------------------------
• เข้าระบบ DAR Online (Portal Login):
  ${systemPortalUrl}

• เปิดดูรายละเอียดคำร้อง (View Request):
  ${viewDocUrl}

• กดเข้าหน้าอนุมัติเอกสาร (Approve Document):
  ${approvalUrl}

${buildEmailSignature(currentUser)}`;

  return { subject, message };
}

interface StakeholderEmailPickerProps {
  allUsers: User[];
  selectedUserIds: string[];
  onChangeSelected: (ids: string[]) => void;
  darContext?: DarEmailContext;
  currentUser: User;
  lang: 'TH' | 'JP' | 'EN';
  defaultSubject?: string;
  defaultMessage?: string;
  compact?: boolean;
  onEmailDispatched?: (info: {
    recipientCount: number;
    recipients: string[];
    timestamp: string;
    mode: 'smtp' | 'recorded' | 'mailto';
    mailtoUrl?: string;
  }) => void;
}

const DEPT_ORDER = [
  'ALL',
  'Management',
  'QMS',
  'QA/QC',
  'HR',
  'PC&L',
  'Production',
  'Sales / Purchasing',
  'Accounting/Finance'
];

export default function StakeholderEmailPicker({
  allUsers,
  selectedUserIds,
  onChangeSelected,
  darContext,
  currentUser,
  lang,
  defaultSubject,
  defaultMessage,
  compact = false,
  onEmailDispatched
}: StakeholderEmailPickerProps) {
  const isTh = lang === 'TH';
  const isJp = lang === 'JP';

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDept, setSelectedDept] = useState<string>('ALL');
  const [previewMode, setPreviewMode] = useState<'flex' | 'edit'>('flex');
  const [customNote, setCustomNote] = useState('');

  const systemPortalUrl = DAR_PORTAL_BASE_URL;
  const viewDocUrl = useMemo(() => {
    const darNo = darContext?.darNo?.trim();
    return darNo
      ? `${DAR_PORTAL_BASE_URL}?tab=dar_form&darNo=${encodeURIComponent(darNo)}`
      : DAR_PORTAL_BASE_URL;
  }, [darContext?.darNo]);

  const approvalUrl = useMemo(() => {
    const darNo = darContext?.darNo?.trim();
    return darNo
      ? `${DAR_PORTAL_BASE_URL}?tab=approval&darNo=${encodeURIComponent(darNo)}`
      : `${DAR_PORTAL_BASE_URL}?tab=approval`;
  }, [darContext?.darNo]);

  const generatedContent = useMemo(() => {
    return buildBilingualDarEmailContent({
      darContext,
      currentUser,
      systemPortalUrl,
      viewDocUrl,
      approvalUrl
    });
  }, [darContext, currentUser, systemPortalUrl, viewDocUrl, approvalUrl]);

  const generatedSubject = defaultSubject || generatedContent.subject;
  const generatedMessage = defaultMessage || generatedContent.message;

  const [subject, setSubject] = useState(generatedSubject);
  const [message, setMessage] = useState(generatedMessage);
  const [isCustomText, setIsCustomText] = useState(false);

  const [isSending, setIsSending] = useState(false);
  const [sendError, setSendError] = useState<string | null>(null);
  const [copiedMailMsg, setCopiedMailMsg] = useState(false);
  const [sendResult, setSendResult] = useState<{
    mode: 'smtp' | 'recorded' | 'mailto';
    recipientCount: number;
    recipients: string[];
    timestamp: string;
    mailtoUrl: string;
  } | null>(null);

  useEffect(() => {
    if (!isCustomText) {
      setSubject(generatedSubject);
      setMessage(generatedMessage);
    }
  }, [generatedSubject, generatedMessage, isCustomText]);

  const validUsers = useMemo(() => {
    return allUsers.filter((u) => u.email && u.email.includes('@'));
  }, [allUsers]);

  const departments = useMemo(() => {
    const present = new Set<string>(
      validUsers
        .map((u) => u.department)
        .filter((d): d is string => typeof d === 'string' && d.length > 0)
    );
    const ordered: string[] = DEPT_ORDER.filter((d) => d === 'ALL' || present.has(d));
    present.forEach((d) => {
      if (!ordered.includes(d)) ordered.push(d);
    });
    return ordered;
  }, [validUsers]);

  const filteredUsers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return validUsers.filter((u) => {
      const deptMatch = selectedDept === 'ALL' || u.department === selectedDept;
      if (!deptMatch) return false;
      if (!q) return true;
      return (
        (u.username || '').toLowerCase().includes(q) ||
        (u.nameEng || '').toLowerCase().includes(q) ||
        (u.nameTh || '').toLowerCase().includes(q) ||
        (u.name || '').toLowerCase().includes(q) ||
        (u.position || '').toLowerCase().includes(q) ||
        (u.department || '').toLowerCase().includes(q) ||
        (u.email || '').toLowerCase().includes(q)
      );
    });
  }, [validUsers, selectedDept, searchQuery]);

  const selectedUsers = useMemo(() => {
    const idSet = new Set(selectedUserIds);
    return validUsers.filter((u) => idSet.has(u.id));
  }, [validUsers, selectedUserIds]);

  const uniqueEmails = useMemo(() => {
    return Array.from(new Set(selectedUsers.map((u) => u.email.trim()).filter(Boolean)));
  }, [selectedUsers]);

  const toggleUser = (userId: string) => {
    setSendError(null);
    if (selectedUserIds.includes(userId)) {
      onChangeSelected(selectedUserIds.filter((id) => id !== userId));
    } else {
      onChangeSelected([...selectedUserIds, userId]);
    }
  };

  const handleSelectFiltered = () => {
    setSendError(null);
    const merged = new Set(selectedUserIds);
    filteredUsers.forEach((u) => merged.add(u.id));
    onChangeSelected(Array.from(merged));
  };

  const handleClearSelection = () => {
    setSendError(null);
    onChangeSelected([]);
  };

  const handleResetTemplate = () => {
    setIsCustomText(false);
    setCustomNote('');
    setSubject(generatedSubject);
    setMessage(generatedMessage);
  };

  const darNo = darContext?.darNo || 'DAR-PENDING';
  const docNo = darContext?.docNo || darContext?.documents?.[0]?.documentNo || '-';
  const docName = darContext?.docName || darContext?.documents?.[0]?.documentName || '-';
  const deptLabel = [darContext?.department, darContext?.section].filter(Boolean).join(' / ') || '-';
  const statusInfo = getBilingualStatusInfo(darContext?.status || 'pending_approval');
  const detailsText = darContext?.details || darContext?.documents?.[0]?.details || '-';
  const senderDisplayName = currentUser.nameEng || currentUser.nameTh || currentUser.name || currentUser.username;
  const senderSignature = buildEmailSignature(currentUser);

  const handleSendEmail = async () => {
    if (uniqueEmails.length === 0) {
      setSendError(
        isTh
          ? 'กรุณาติ๊กเลือกผู้รับอีเมลอย่างน้อย 1 รายชื่อก่อนส่ง'
          : isJp
          ? '送信する前に少なくとも1名の受信者を選択してください。'
          : 'Please tick at least one recipient before sending.'
      );
      return;
    }

    setIsSending(true);
    setSendError(null);
    setSendResult(null);

    const finalPlainMessage = customNote.trim()
      ? `${customNote.trim()}\n\n${message}`
      : message;

    try {
      const data = await dispatchDarEmail({
        recipients: uniqueEmails,
        recipientNames: selectedUsers.map((u) => u.nameEng || u.nameTh || u.username),
        subject,
        message: finalPlainMessage,
        customNote: customNote.trim() || undefined,
        darNo,
        systemUrl: viewDocUrl,
        approvalUrl,
        portalUrl: systemPortalUrl,
        darDetails: {
          darNo,
          docNo,
          docName,
          department: darContext?.department || '-',
          section: darContext?.section || '',
          deptLabel,
          status: darContext?.status || 'pending_approval',
          statusTh: statusInfo.th,
          statusEn: statusInfo.en,
          statusCombined: statusInfo.combined,
          badgeBg: statusInfo.badgeBg,
          badgeText: statusInfo.badgeText,
          badgeBorder: statusInfo.badgeBorder,
          details: detailsText,
          createdDate: darContext?.createdDate || new Date().toISOString().substring(0, 10),
          requestedByName: darContext?.requestedByName || senderDisplayName
        },
        sender: {
          id: currentUser.id,
          username: currentUser.username,
          role: currentUser.role,
          name: senderDisplayName,
          email: currentUser.email,
          department: currentUser.department,
          position: currentUser.position,
          signatureText: senderSignature
        }
      });

      const resultPayload = {
        mode: data.mode,
        recipientCount: data.recipientCount,
        recipients: data.recipients,
        timestamp: data.timestamp,
        mailtoUrl: data.mailtoUrl
      };
      setSendResult(resultPayload);
      onEmailDispatched?.({
        recipientCount: resultPayload.recipientCount,
        recipients: resultPayload.recipients,
        timestamp: resultPayload.timestamp,
        mode: resultPayload.mode,
        mailtoUrl: resultPayload.mailtoUrl
      });

      // Whenever email was not directly delivered via server SMTP, open local email client (Outlook / Mail)
      if (data.mode !== 'smtp' && resultPayload.mailtoUrl) {
        const anchor = document.createElement('a');
        anchor.href = resultPayload.mailtoUrl;
        anchor.style.display = 'none';
        document.body.appendChild(anchor);
        anchor.click();
        document.body.removeChild(anchor);
      }
    } catch (err: any) {
      setSendError(err.message || 'Failed to send email notification.');
    } finally {
      setIsSending(false);
    }
  };

  const handleCopyEmailText = async () => {
    const fullText = `To: ${uniqueEmails.join(', ')}\nSubject: ${subject}\n\n${
      customNote.trim() ? `${customNote.trim()}\n\n` : ''
    }${message}`;
    try {
      await navigator.clipboard.writeText(fullText);
      setCopiedMailMsg(true);
      setTimeout(() => setCopiedMailMsg(false), 3000);
    } catch {
      // ignore clipboard error
    }
  };

  return (
    <div className="bg-white border border-sky-200 rounded-2xl shadow-sm overflow-hidden">
      {/* Header Bar */}
      <div className="bg-sky-50/80 border-b border-sky-200 px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-sky-600 text-white flex items-center justify-center shrink-0">
            <Mail className="w-4 h-4" />
          </div>
          <div>
            <h4 className="text-sm font-bold text-slate-900 leading-tight">
              {isTh
                ? 'เลือกผู้ที่เกี่ยวข้องและส่งอีเมล์แจ้งเตือน (Flex Card พร้อมปุ่มกดเข้าระบบ)'
                : isJp
                ? '関係者選択・Flexカード形式メール通知送信'
                : 'Select Stakeholders & Send Flex Card Email Notification'}
            </h4>
            <p className="text-[11px] text-slate-500 mt-0.5">
              {isTh
                ? 'รูปแบบการ์ด Flex เป็นระเบียบ พร้อมปุ่มกดเข้าระบบ เปิดดูเอกสาร และอนุมัติ (ไม่มีไฟล์แนบรูป)'
                : isJp
                ? '整理されたFlexカード形式とシステム/承認ボタンリンクを送信します'
                : 'Clean Flex Card layout with Portal Login, View Request & Direct Approval buttons'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 text-xs font-semibold text-sky-800 bg-white border border-sky-200 px-3 py-1.5 rounded-xl tabular-nums shrink-0 self-start sm:self-center">
          <Users className="w-3.5 h-3.5 text-sky-600" />
          <span>
            {isTh
              ? `เลือกแล้ว ${selectedUsers.length} คน (${uniqueEmails.length} อีเมล)`
              : isJp
              ? `選択済み ${selectedUsers.length}名 (${uniqueEmails.length}件)`
              : `${selectedUsers.length} selected (${uniqueEmails.length} emails)`}
          </span>
        </div>
      </div>

      <div className="p-4 grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Left Column: Search, Dept Filter & Checkbox Directory */}
        <div className="lg:col-span-6 space-y-3">
          <div className="flex flex-col sm:flex-row gap-2">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={
                  isTh
                    ? 'ค้นหาชื่อ, รหัสพนักงาน (SAT...), ตำแหน่ง หรืออีเมล...'
                    : isJp
                    ? '氏名・社員番号・役職・メールで検索...'
                    : 'Search name, emp no, position, or email...'
                }
                className="w-full pl-9 pr-3 py-2 text-xs bg-sky-50/40 border border-sky-200 rounded-xl text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500"
              />
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={handleSelectFiltered}
                className="px-2.5 py-2 text-[11px] font-bold bg-sky-50 hover:bg-sky-100 text-sky-700 border border-sky-200 rounded-xl transition-colors cursor-pointer whitespace-nowrap shrink-0 flex items-center gap-1"
              >
                <CheckSquare className="w-3.5 h-3.5" />
                {isTh ? 'เลือกทั้งหมดที่แสดง' : isJp ? '表示中を全選択' : 'Select All'}
              </button>
              <button
                type="button"
                onClick={handleClearSelection}
                className="px-2.5 py-2 text-[11px] font-semibold bg-white hover:bg-slate-50 text-slate-600 border border-slate-200 rounded-xl transition-colors cursor-pointer whitespace-nowrap shrink-0 flex items-center gap-1"
              >
                <Square className="w-3.5 h-3.5" />
                {isTh ? 'ล้างที่เลือก' : isJp ? 'クリア' : 'Clear'}
              </button>
            </div>
          </div>

          {/* Department Filter Buttons */}
          <div className="flex flex-wrap gap-1.5">
            {departments.map((dept) => {
              const active = selectedDept === dept;
              return (
                <button
                  key={dept}
                  type="button"
                  onClick={() => setSelectedDept(dept)}
                  className={`px-2.5 py-1 text-[11px] font-semibold rounded-lg border transition-colors cursor-pointer whitespace-nowrap ${
                    active
                      ? 'bg-sky-600 text-white border-sky-600'
                      : 'bg-white text-slate-600 border-sky-200 hover:bg-sky-50 hover:text-sky-800'
                  }`}
                >
                  {dept === 'ALL' ? (isTh ? 'ทุกแผนก' : isJp ? '全部署' : 'All Depts') : dept}
                </button>
              );
            })}
          </div>

          {/* Scrollable Checkbox List */}
          <div
            className={`border border-sky-200 rounded-xl bg-sky-50/20 overflow-y-auto divide-y divide-sky-100 ${
              compact ? 'max-h-80' : 'max-h-[440px]'
            }`}
          >
            {filteredUsers.length === 0 ? (
              <div className="py-8 text-center text-xs text-slate-400">
                {isTh ? 'ไม่พบรายชื่อที่ตรงกับเงื่อนไข' : isJp ? '該当する社員が見つかりません' : 'No matching employees found'}
              </div>
            ) : (
              filteredUsers.map((user) => {
                const isChecked = selectedUserIds.includes(user.id);
                const displayName = user.nameEng || user.nameTh || user.name || user.username;
                return (
                  <label
                    key={user.id}
                    className={`flex items-center gap-3 px-3 py-2.5 cursor-pointer transition-colors select-none ${
                      isChecked ? 'bg-sky-50/90' : 'hover:bg-white'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={isChecked}
                      onChange={() => toggleUser(user.id)}
                      className="w-4 h-4 rounded border-sky-300 text-sky-600 focus:ring-sky-500 shrink-0 cursor-pointer"
                    />
                    <div className="min-w-0 flex-1 grid grid-cols-1 sm:grid-cols-12 gap-1 sm:gap-2 items-center">
                      <div className="sm:col-span-6 min-w-0">
                        <div className="text-xs font-bold text-slate-900 truncate">
                          {displayName}
                        </div>
                        <div className="text-[11px] text-slate-500 truncate">
                          <span className="font-mono font-semibold text-sky-700">{user.username}</span>
                          <span className="mx-1.5 text-slate-300">|</span>
                          <span>{user.department}</span>
                          {user.position ? ` · ${user.position}` : ''}
                        </div>
                      </div>
                      <div className="sm:col-span-6 sm:text-right">
                        <span className="text-[11px] font-mono text-slate-600 break-all">
                          {user.email}
                        </span>
                      </div>
                    </div>
                  </label>
                );
              })
            )}
          </div>
        </div>

        {/* Right Column: Flex Card Preview & Clean Dispatch */}
        <div className="lg:col-span-6 flex flex-col justify-between space-y-3 bg-sky-50/40 border border-sky-200 rounded-xl p-3.5">
          <div className="space-y-2.5">
            {/* Mode Switcher & Sender Bar */}
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex bg-white border border-sky-200 rounded-lg p-0.5 text-[11px] font-bold">
                <button
                  type="button"
                  onClick={() => setPreviewMode('flex')}
                  className={`px-2.5 py-1 rounded-md flex items-center gap-1 transition-colors cursor-pointer ${
                    previewMode === 'flex'
                      ? 'bg-sky-600 text-white'
                      : 'text-slate-600 hover:text-sky-800'
                  }`}
                >
                  <Eye className="w-3 h-3" />
                  <span>{isTh ? 'ตัวอย่างการ์ด Flex' : isJp ? 'Flexカードプレビュー' : 'Flex Card Preview'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewMode('edit')}
                  className={`px-2.5 py-1 rounded-md flex items-center gap-1 transition-colors cursor-pointer ${
                    previewMode === 'edit'
                      ? 'bg-sky-600 text-white'
                      : 'text-slate-600 hover:text-sky-800'
                  }`}
                >
                  <Edit3 className="w-3 h-3" />
                  <span>{isTh ? 'แก้ไขข้อความ / หัวข้อ' : isJp ? '件名・本文編集' : 'Edit Text'}</span>
                </button>
              </div>

              {(isCustomText || customNote) && (
                <button
                  type="button"
                  onClick={handleResetTemplate}
                  className="text-[11px] text-sky-700 hover:text-sky-900 font-semibold flex items-center gap-1 cursor-pointer"
                >
                  <RotateCcw className="w-3 h-3" />
                  {isTh ? 'รีเซ็ตอัตโนมัติ' : isJp ? 'リセット' : 'Reset'}
                </button>
              )}
            </div>

            <div className="bg-white border border-sky-200 rounded-lg px-2.5 py-1.5 flex items-center justify-between gap-2 text-[11px]">
              <span className="text-slate-500 font-semibold shrink-0">
                {isTh ? 'ผู้ส่ง (Sender):' : isJp ? '送信者 (From):' : 'Sender:'}
              </span>
              <span className="font-mono font-bold text-sky-800 truncate">
                {senderDisplayName} &lt;{currentUser.email}&gt;
              </span>
            </div>

            {previewMode === 'flex' ? (
              <div className="space-y-2.5">
                {/* Flex Card Visual Preview */}
                <div className="bg-white border border-sky-200 rounded-2xl overflow-hidden shadow-sm">
                  {/* Flex Card Header */}
                  <div className="bg-gradient-to-r from-sky-700 to-sky-600 text-white px-4 py-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[10px] font-extrabold uppercase tracking-wider text-sky-100">
                        SUMINO AAPICO QMS • DAR ONLINE
                      </span>
                      <span className="font-mono text-[10px] font-bold bg-white/15 px-2 py-0.5 rounded-md">
                        {darNo}
                      </span>
                    </div>
                    <h5 className="text-sm font-extrabold mt-1 leading-snug">
                      {isTh ? 'แจ้งเตือนคำร้องขอดำเนินการด้านเอกสาร (DAR)' : 'Document Action Request (DAR) Notification'}
                    </h5>
                  </div>

                  {/* Flex Card Body */}
                  <div className="p-3.5 space-y-3 text-xs">
                    {/* Status Row */}
                    <div className="flex items-center justify-between gap-2 pb-2 border-b border-sky-100">
                      <span className="text-[11px] font-semibold text-slate-500">
                        {isTh ? 'สถานะปัจจุบัน / Status' : 'Current Status'}
                      </span>
                      <span
                        className="px-2.5 py-0.5 rounded-md text-[11px] font-bold border"
                        style={{
                          backgroundColor: statusInfo.badgeBg,
                          color: statusInfo.badgeText,
                          borderColor: statusInfo.badgeBorder
                        }}
                      >
                        {statusInfo.combined}
                      </span>
                    </div>

                    {/* Structured Info Grid */}
                    <div className="space-y-1.5 text-[11px]">
                      <div className="grid grid-cols-12 gap-2">
                        <span className="col-span-5 text-slate-500 font-semibold">เลขที่คำร้อง (DAR No.):</span>
                        <span className="col-span-7 font-mono font-bold text-slate-900 text-right">{darNo}</span>
                      </div>
                      <div className="grid grid-cols-12 gap-2">
                        <span className="col-span-5 text-slate-500 font-semibold">หมายเลขเอกสาร (Doc No.):</span>
                        <span className="col-span-7 font-mono font-bold text-sky-800 text-right">{docNo}</span>
                      </div>
                      <div className="grid grid-cols-12 gap-2">
                        <span className="col-span-5 text-slate-500 font-semibold">ชื่อเอกสาร (Doc Name):</span>
                        <span className="col-span-7 font-bold text-slate-900 text-right break-words">{docName}</span>
                      </div>
                      <div className="grid grid-cols-12 gap-2">
                        <span className="col-span-5 text-slate-500 font-semibold">ฝ่าย / แผนก (Dept):</span>
                        <span className="col-span-7 font-medium text-slate-800 text-right">{deptLabel}</span>
                      </div>
                    </div>

                    {/* Details Box */}
                    <div className="bg-sky-50/70 border border-sky-100 rounded-xl p-2.5">
                      <div className="text-[10px] font-bold text-sky-800 uppercase mb-0.5">
                        รายละเอียด / Details
                      </div>
                      <div className="text-[11px] text-slate-700 leading-relaxed whitespace-pre-line">
                        {detailsText}
                      </div>
                    </div>

                    {customNote.trim() && (
                      <div className="bg-amber-50/80 border border-amber-200 rounded-xl p-2.5 text-[11px] text-amber-900">
                        <span className="font-bold">หมายเหตุเพิ่มเติม: </span>
                        {customNote.trim()}
                      </div>
                    )}

                    {/* Action Buttons */}
                    <div className="pt-1 space-y-2">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        <a
                          href={approvalUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="sm:col-span-2 w-full py-2 px-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-colors shadow-sm"
                        >
                          <CheckCircle2 className="w-4 h-4" />
                          <span>กดเข้าหน้าอนุมัติเอกสาร / Approve Document</span>
                        </a>
                        <a
                          href={viewDocUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="py-2 px-3 bg-sky-600 hover:bg-sky-700 text-white rounded-xl text-[11px] font-bold flex items-center justify-center gap-1.5 transition-colors"
                        >
                          <FileText className="w-3.5 h-3.5" />
                          <span>เปิดดูคำร้องเอกสาร / View Request</span>
                        </a>
                        <a
                          href={systemPortalUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="py-2 px-3 bg-white hover:bg-sky-50 text-sky-800 border border-sky-300 rounded-xl text-[11px] font-bold flex items-center justify-center gap-1.5 transition-colors"
                        >
                          <LogIn className="w-3.5 h-3.5" />
                          <span>เข้าสู่ระบบ / Portal Login</span>
                        </a>
                      </div>
                    </div>

                    {/* Footer Signature Preview */}
                    <div className="pt-2.5 border-t border-sky-100 text-[10.5px] text-slate-500 whitespace-pre-line leading-relaxed">
                      {senderSignature}
                    </div>
                  </div>
                </div>

                {/* Optional Short Note */}
                <div>
                  <input
                    type="text"
                    value={customNote}
                    onChange={(e) => setCustomNote(e.target.value)}
                    placeholder={
                      isTh
                        ? 'เพิ่มข้อความ/หมายเหตุถึงผู้รับ (ไม่บังคับ)...'
                        : isJp
                        ? '任意の補足メッセージを追加...'
                        : 'Add optional note to recipients...'
                    }
                    className="w-full px-3 py-1.5 text-xs bg-white border border-sky-200 rounded-lg text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500"
                  />
                </div>
              </div>
            ) : (
              <div className="space-y-2">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                    {isTh ? 'หัวข้ออีเมล์ (Subject)' : isJp ? '件名 (Subject)' : 'Subject'}
                  </label>
                  <input
                    type="text"
                    value={subject}
                    onChange={(e) => {
                      setIsCustomText(true);
                      setSubject(e.target.value);
                    }}
                    className="w-full px-3 py-1.5 text-xs bg-white border border-sky-200 rounded-lg text-slate-800 focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                    {isTh ? 'ข้อความอีเมล์ (ไทย / อังกฤษ + ลายเซ็น)' : isJp ? '本文 (タイ語/英語・署名)' : 'Message (TH / EN + Signature)'}
                  </label>
                  <textarea
                    value={message}
                    onChange={(e) => {
                      setIsCustomText(true);
                      setMessage(e.target.value);
                    }}
                    rows={compact ? 8 : 10}
                    className="w-full px-3 py-2 text-[11px] bg-white border border-sky-200 rounded-lg text-slate-800 focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500 resize-y leading-relaxed font-mono"
                  />
                </div>
              </div>
            )}

            {uniqueEmails.length > 0 && (
              <div className="text-[11px] text-slate-600 bg-white border border-sky-100 rounded-lg px-2.5 py-2 max-h-16 overflow-y-auto">
                <span className="font-bold text-sky-800">
                  {isTh ? 'ส่งถึง: ' : isJp ? '宛先: ' : 'To: '}
                </span>
                <span className="font-mono break-all">{uniqueEmails.join(', ')}</span>
              </div>
            )}
          </div>

          <div className="space-y-2.5 pt-1">
            {sendError && (
              <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl space-y-2 text-xs text-rose-700">
                <div className="flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{sendError}</span>
                </div>
                {uniqueEmails.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    <a
                      href={buildMailtoUrl(
                        uniqueEmails,
                        subject,
                        customNote.trim() ? `${customNote.trim()}\n\n${message}` : message
                      )}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-sky-600 hover:bg-sky-700 text-white rounded-lg text-[11px] font-bold transition-colors whitespace-nowrap"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      {isTh ? 'ส่งผ่านโปรแกรมอีเมล์ (Outlook / Mail) แทน' : 'Send via Email App (Outlook / Mail)'}
                    </a>
                    <button
                      type="button"
                      onClick={handleCopyEmailText}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white hover:bg-rose-100/60 text-rose-800 border border-rose-300 rounded-lg text-[11px] font-bold transition-colors cursor-pointer whitespace-nowrap"
                    >
                      {copiedMailMsg ? (isTh ? 'คัดลอกข้อความแล้ว ✓' : 'Copied ✓') : isTh ? 'คัดลอกข้อความอีเมล' : 'Copy Email Text'}
                    </button>
                  </div>
                )}
              </div>
            )}

            {sendResult && (
              <div
                className={`p-3 rounded-xl space-y-2 text-xs border ${
                  sendResult.mode === 'smtp'
                    ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                    : 'bg-amber-50 border-amber-300 text-amber-950'
                }`}
              >
                <div className="flex items-start gap-2">
                  {sendResult.mode === 'smtp' ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  ) : (
                    <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                  )}
                  <div className="space-y-1 min-w-0">
                    <div className="font-bold">
                      {sendResult.mode === 'smtp'
                        ? isTh
                          ? `ส่งอีเมล์แบบ Flex Card เรียบร้อยแล้ว (${sendResult.recipientCount} อีเมล)`
                          : isJp
                          ? `Flexカードメール送信完了 (${sendResult.recipientCount}件)`
                          : `Flex Card Email Delivered (${sendResult.recipientCount})`
                        : isTh
                        ? `ยังไม่ได้ตั้งค่า SMTP บนเซิร์ฟเวอร์นี้ — เตรียมร่างอีเมลให้แล้ว (${sendResult.recipientCount} อีเมล)`
                        : isJp
                        ? `SMTP未設定のためメールアプリで送信準備を行いました (${sendResult.recipientCount}件)`
                        : `SMTP not configured on host — Email draft prepared (${sendResult.recipientCount})`}
                    </div>
                    {sendResult.mode !== 'smtp' && (
                      <p className="text-[11px] text-amber-800 leading-relaxed">
                        {isTh
                          ? 'กรุณากดปุ่ม "เปิดโปรแกรมอีเมล์เพื่อส่ง" ด้านล่างเพื่อส่งผ่าน Outlook / Mail ทันที (หากต้องการให้เว็บส่งอัตโนมัติในพื้นหลัง ให้เพิ่มค่า SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS ใน Netlify Environment Variables)'
                          : 'Click "Open Email Client" below to send via Outlook / Mail, or configure SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS in Netlify Environment Variables for automatic background delivery.'}
                      </p>
                    )}
                    <div
                      className={`text-[11px] font-mono tabular-nums ${
                        sendResult.mode === 'smtp' ? 'text-emerald-700' : 'text-amber-700'
                      }`}
                    >
                      {new Date(sendResult.timestamp).toLocaleString(isTh ? 'th-TH' : 'ja-JP')}
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2">
                  <a
                    href={sendResult.mailtoUrl}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-sky-600 hover:bg-sky-700 text-white rounded-lg text-[11px] font-bold transition-colors whitespace-nowrap"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    {isTh
                      ? 'เปิดโปรแกรมอีเมล์เพื่อส่ง (Outlook / Mail)'
                      : isJp
                      ? 'メールアプリを開く (Outlook / Mail)'
                      : 'Open Email Client (Outlook / Mail)'}
                  </a>
                  <button
                    type="button"
                    onClick={handleCopyEmailText}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 bg-white border rounded-lg text-[11px] font-bold transition-colors cursor-pointer whitespace-nowrap ${
                      sendResult.mode === 'smtp'
                        ? 'hover:bg-emerald-100/70 text-emerald-800 border-emerald-300'
                        : 'hover:bg-amber-100/70 text-amber-900 border-amber-300'
                    }`}
                  >
                    {copiedMailMsg
                      ? isTh
                        ? 'คัดลอกข้อความแล้ว ✓'
                        : 'Copied ✓'
                      : isTh
                      ? 'คัดลอกข้อความอีเมล'
                      : 'Copy Email Text'}
                  </button>
                </div>
              </div>
            )}

            <button
              type="button"
              disabled={isSending}
              onClick={handleSendEmail}
              className="w-full py-2.5 px-4 bg-sky-600 hover:bg-sky-700 disabled:bg-sky-300 text-white text-xs font-bold rounded-xl flex items-center justify-center gap-2 transition-colors shadow-sm cursor-pointer whitespace-nowrap shrink-0"
            >
              {isSending ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Send className="w-4 h-4" />
              )}
              <span>
                {isSending
                  ? isTh
                    ? 'กำลังส่งอีเมล์ Flex Card...'
                    : isJp
                    ? 'メール送信中...'
                    : 'Sending Flex Card Email...'
                  : isTh
                  ? `ส่งอีเมล์แจ้งเตือนผู้ที่เลือก (${uniqueEmails.length})`
                  : isJp
                  ? `選択した関係者へメール送信 (${uniqueEmails.length})`
                  : `Send Email Notification (${uniqueEmails.length})`}
              </span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
