import React, { useState } from 'react';
import {
  FileSpreadsheet,
  History,
  Printer,
  ArrowDownToLine,
  Search,
  Filter,
  Clock,
  CheckCircle2,
  AlertCircle,
  ChevronRight,
  FileText,
  Eye
} from 'lucide-react';
import { DARForm, AuditTrail, PrintLog } from '../types/dar';
import { getDarWorkflowSummary } from '../utils/darWorkflowStatus';

interface ReportAndAuditViewProps {
  dars: DARForm[];
  audits: AuditTrail[];
  prints: PrintLog[];
  lang: 'TH' | 'JP' | 'EN';
  translations: any;
  activeReportType: 'reports' | 'audit_logs';
  onOpenDar?: (dar: DARForm) => void;
}

export default function ReportAndAuditView({
  dars,
  audits,
  prints,
  lang,
  translations,
  activeReportType,
  onOpenDar
}: ReportAndAuditViewProps) {
  const t = translations[lang];
  const isTh = lang === 'TH';
  const isJp = lang === 'JP';

  const [subTab, setSubTab] = useState<'master' | 'prints' | 'audits'>(
    activeReportType === 'audit_logs' ? 'audits' : 'master'
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [isExporting, setIsExporting] = useState(false);
  const [exportNotice, setExportNotice] = useState<string | null>(null);

  const filteredDars = dars.filter((d) => {
    const docNo = d.documents[0]?.documentNo || '';
    const docName = d.documents[0]?.documentName || '';
    const darNoStr = d.darNo || '';
    const q = searchQuery.toLowerCase();
    const matchesQuery =
      docNo.toLowerCase().includes(q) ||
      docName.toLowerCase().includes(q) ||
      darNoStr.toLowerCase().includes(q) ||
      (d.department || '').toLowerCase().includes(q);
    const matchesStatus = statusFilter === 'all' || d.status === statusFilter;
    return matchesQuery && matchesStatus;
  });

  const handleExportCsv = () => {
    setIsExporting(true);
    setExportNotice(null);
    try {
      const escapeCsv = (val: string) => `"${String(val || '').replace(/"/g, '""')}"`;
      const headers = ['DAR No.', 'Document No.', 'Document Name', 'Rev', 'Department', 'Step Progress', 'Status', 'Effective Date'];
      const rows = filteredDars.map((d) => {
        const summary = getDarWorkflowSummary(d);
        return [
          escapeCsv(d.darNo),
          escapeCsv(d.documents[0]?.documentNo || '-'),
          escapeCsv(d.documents[0]?.documentName || '-'),
          escapeCsv(d.documents[0]?.revision || '00'),
          escapeCsv([d.department, d.section].filter(Boolean).join(' / ')),
          escapeCsv(isTh ? summary.headlineTh : summary.headlineEn),
          escapeCsv(d.status),
          escapeCsv(d.dccChecklist?.effectiveDate || '-')
        ].join(',');
      });
      const csv = '\uFEFF' + [headers.join(','), ...rows].join('\n');
      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `DAR_Register_${new Date().toISOString().substring(0, 10)}.csv`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      setExportNotice(
        isTh
          ? 'ส่งออกไฟล์ทะเบียนคุมเอกสาร (.csv) สำเร็จแล้ว'
          : isJp
          ? '登録一覧ファイル (.csv) をダウンロードしました'
          : 'Exported DAR register CSV file successfully.'
      );
    } finally {
      setIsExporting(false);
    }
  };

  const getToneBadge = (tone: ReturnType<typeof getDarWorkflowSummary>['badgeTone']) => {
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

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center border-b border-sky-200 pb-3 gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-800 tracking-tight flex items-center gap-2">
            <FileSpreadsheet className="w-5 h-5 text-sky-600" />
            {subTab === 'master'
              ? t.reports
              : subTab === 'prints'
              ? isTh
                ? 'รายงานประวัติการจัดพิมพ์และกระจายเล่ม'
                : 'Print History'
              : t.auditLogs}
          </h2>
          <p className="text-xs text-slate-500">
            {isTh
              ? 'ประวัติการลงทะเบียนเอกสารพร้อมแสดงสถานะขั้นตอนการดำเนินงาน (ขั้นตอนที่ 1–4) แบบเรียลไทม์'
              : isJp
              ? '登録履歴・承認ステップ進捗および監査ログをリアルタイムで確認できます'
              : 'Document registration history, workflow step progress, and audit logs'}
          </p>
        </div>

        {/* Local Tab bar selection */}
        <div className="flex bg-sky-100/60 border border-sky-200 p-1 rounded-xl">
          <button
            onClick={() => setSubTab('master')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
              subTab === 'master' ? 'bg-sky-600 text-white shadow-sm' : 'text-slate-600 hover:text-sky-900'
            }`}
          >
            <FileText className="w-4 h-4" />
            {isTh ? 'ทะเบียนคุมเอกสาร' : isJp ? '文書登録台帳' : 'Document Register'}
          </button>
          <button
            onClick={() => setSubTab('prints')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
              subTab === 'prints' ? 'bg-sky-600 text-white shadow-sm' : 'text-slate-600 hover:text-sky-900'
            }`}
          >
            <Printer className="w-4 h-4" />
            {isTh ? 'ประวัติการพิมพ์ (DCC)' : isJp ? '印刷履歴' : 'Print History'}
          </button>
          <button
            onClick={() => setSubTab('audits')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
              subTab === 'audits' ? 'bg-sky-600 text-white shadow-sm' : 'text-slate-600 hover:text-sky-900'
            }`}
          >
            <History className="w-4 h-4" />
            {t.auditLogs}
          </button>
        </div>
      </div>

      {/* Control Filters Toolbar */}
      <div className="flex flex-col md:flex-row gap-3 bg-white border border-sky-200 p-4 rounded-xl shadow-sm justify-between items-center">
        <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto items-stretch sm:items-center">
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400 pointer-events-none" />
            <input
              type="text"
              placeholder={translations[lang].searchPlaceholder}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9 pr-4 py-2 text-xs border border-sky-200 rounded-lg w-full sm:w-64 focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500 bg-sky-50/30"
            />
          </div>

          {subTab === 'master' && (
            <div className="flex items-center gap-2">
              <Filter className="w-4 h-4 text-slate-400 hidden sm:block shrink-0" />
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="border border-sky-200 rounded-lg py-2 px-3 text-xs focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500 bg-sky-50/30"
              >
                <option value="all">{isTh ? 'แสดงสถานะทั้งหมด' : 'All Statuses'}</option>
                <option value="draft">{translations[lang].statusDraft}</option>
                <option value="pending_approval">{translations[lang].statusPendingApproval}</option>
                <option value="pending_dcc">{translations[lang].statusPendingDcc}</option>
                <option value="pending_qmr">{translations[lang].statusPendingQmr}</option>
                <option value="approved">{translations[lang].statusApproved}</option>
                <option value="rejected">{translations[lang].statusRejected}</option>
                <option value="not_approved">{translations[lang].statusNotApproved}</option>
              </select>
            </div>
          )}
        </div>

        <button
          onClick={handleExportCsv}
          disabled={isExporting}
          className="w-full md:w-auto px-4 py-2 bg-sky-600 hover:bg-sky-700 disabled:opacity-50 text-white text-xs font-bold rounded-lg flex items-center justify-center gap-2 transition-colors cursor-pointer"
        >
          <ArrowDownToLine className="w-4 h-4" />
          <span>{isExporting ? 'Exporting...' : t.excelExport}</span>
        </button>
      </div>

      {exportNotice && (
        <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 px-4 py-2.5 rounded-xl text-xs font-bold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{exportNotice}</span>
        </div>
      )}

      {/* Main Grid display table depending on active sub-tab category */}
      <div className="bg-white border border-sky-200 rounded-2xl shadow-sm p-5 overflow-x-auto">
        {/* SUB TAB 1: MASTER DOCUMENT REGISTERS WITH STEP PROGRESS */}
        {subTab === 'master' && (
          <table className="w-full text-left text-xs text-slate-800">
            <thead>
              <tr className="border-b border-sky-200 text-slate-500 font-bold">
                <th className="py-2.5 px-3">DAR No.</th>
                <th className="py-2.5 px-3">{isTh ? 'เอกสาร / รายละเอียด' : isJp ? '対象文書' : 'Document'}</th>
                <th className="py-2.5 px-3 text-center">Rev.</th>
                <th className="py-2.5 px-3">{isTh ? 'ฝ่าย/ผู้ยื่นขอ' : isJp ? '部署・申請者' : 'Dept / Requester'}</th>
                <th className="py-2.5 px-3">{isTh ? 'สถานะ & ดำเนินการถึงขั้นตอน' : isJp ? '承認ステップ進捗' : 'Workflow Step Progress'}</th>
                <th className="py-2.5 px-3">{isTh ? 'วันที่บังคับใช้' : isJp ? '発効日' : 'Effective Date'}</th>
                {onOpenDar && <th className="py-2.5 px-3 text-right">{isTh ? 'เปิดดู' : isJp ? '操作' : 'Action'}</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-sky-100">
              {filteredDars.map((dar) => {
                const summary = getDarWorkflowSummary(dar);
                const headline = isTh ? summary.headlineTh : isJp ? summary.headlineJp : summary.headlineEn;
                const nextActor = isTh ? summary.nextActorTh : isJp ? summary.nextActorJp : summary.nextActorEn;

                return (
                  <tr key={dar.id} className="hover:bg-sky-50/40 transition-colors align-top">
                    <td className="py-3.5 px-3 whitespace-nowrap">
                      <div className="font-mono font-extrabold text-sky-900">{dar.darNo}</div>
                      <div className="text-[10px] text-slate-400 font-mono mt-0.5">{dar.createdDate}</div>
                    </td>

                    <td className="py-3.5 px-3 min-w-[200px]">
                      <div className="font-mono text-[11px] font-bold text-sky-700">
                        {dar.documents[0]?.documentNo || 'N/A'}
                      </div>
                      <div className="font-bold text-slate-900 mt-0.5">
                        {dar.documents[0]?.documentName || 'No item details'}
                      </div>
                      <p className="text-[10px] text-slate-400 line-clamp-1 italic mt-0.5">
                        "{dar.documents[0]?.details || 'N/A'}"
                      </p>
                    </td>

                    <td className="py-3.5 px-3 text-center">
                      <span className="inline-block font-mono font-bold bg-sky-50 border border-sky-200 text-sky-800 px-2 py-0.5 rounded">
                        {dar.documents[0]?.revision || '00'}
                      </span>
                    </td>

                    <td className="py-3.5 px-3 whitespace-nowrap">
                      <div className="font-semibold text-slate-800">{dar.department}</div>
                      <div className="text-[10px] text-slate-500">
                        {dar.section} {dar.requestedBy?.name ? `· ${dar.requestedBy.name}` : ''}
                      </div>
                    </td>

                    <td className="py-3.5 px-3 min-w-[270px]">
                      <div className="space-y-1.5">
                        <span
                          className={`inline-block px-2 py-0.5 rounded-md text-[10px] font-bold border ${getToneBadge(
                            summary.badgeTone
                          )}`}
                        >
                          {headline}
                        </span>

                        {/* Compact 4-step indicator */}
                        <div className="flex flex-wrap items-center gap-1 text-[10px]">
                          {summary.steps.map((step, idx) => (
                            <React.Fragment key={step.key}>
                              <span
                                className={`inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded border font-semibold ${
                                  step.state === 'completed'
                                    ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                    : step.state === 'current'
                                    ? 'bg-sky-100 text-sky-800 border-sky-300 font-bold'
                                    : step.state === 'rejected'
                                    ? 'bg-rose-50 text-rose-700 border-rose-200'
                                    : 'bg-slate-50 text-slate-400 border-slate-200'
                                }`}
                                title={step.actorName ? `${step.actorName} (${step.date || '-'})` : undefined}
                              >
                                {step.state === 'completed' ? (
                                  <CheckCircle2 className="w-2.5 h-2.5 text-emerald-600" />
                                ) : step.state === 'current' ? (
                                  <Clock className="w-2.5 h-2.5 text-sky-600" />
                                ) : step.state === 'rejected' ? (
                                  <AlertCircle className="w-2.5 h-2.5 text-rose-600" />
                                ) : null}
                                <span>{step.stepNumber}. {step.key === 'requester' ? (isTh ? 'ผู้ขอ' : 'Req') : step.key === 'approver' ? (isTh ? 'หน.แผนก' : 'Appr') : step.key.toUpperCase()}</span>
                              </span>
                              {idx < 3 && <ChevronRight className="w-2.5 h-2.5 text-slate-300 shrink-0" />}
                            </React.Fragment>
                          ))}
                        </div>

                        <div className="text-[10px] text-slate-500">
                          {isTh ? 'ขั้นตอนถัดไป/ผู้ดูแล: ' : 'Pending: '}
                          <span className="font-semibold text-slate-700">{nextActor}</span>
                        </div>
                      </div>
                    </td>

                    <td className="py-3.5 px-3 font-mono font-semibold text-slate-700 whitespace-nowrap">
                      {dar.dccChecklist?.effectiveDate ||
                        (dar.status === 'approved' ? 'Effective' : isTh ? 'รอดำเนินการ' : 'Pending')}
                    </td>

                    {onOpenDar && (
                      <td className="py-3.5 px-3 text-right whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => onOpenDar(dar)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 bg-sky-600 hover:bg-sky-700 text-white rounded-lg text-[11px] font-bold transition-colors cursor-pointer"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span>{isTh ? 'เปิดดู' : isJp ? '詳細' : 'Open'}</span>
                        </button>
                      </td>
                    )}
                  </tr>
                );
              })}
              {filteredDars.length === 0 && (
                <tr>
                  <td colSpan={onOpenDar ? 7 : 6} className="text-center py-10 text-slate-400">
                    {isTh ? 'ไม่มีข้อมูลตามเงื่อนไขที่ค้นหา' : 'No record entries matching your selection.'}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        )}

        {/* SUB TAB 2: PRINTS & LOGS HISTORY */}
        {subTab === 'prints' && (
          <table className="w-full text-left text-xs text-slate-800">
            <thead>
              <tr className="border-b border-slate-200 text-slate-400 font-bold pb-2">
                <th className="py-2 px-3">Print Event ID</th>
                <th className="py-2 px-3">DAR Target No.</th>
                <th className="py-2 px-3">{lang === 'TH' ? 'ผู้ดำเนินจัดเตรียมเอกสาร' : 'Operated By'}</th>
                <th className="py-2 px-3">{lang === 'TH' ? 'บทบาท / ตำแหน่งตรวจสอบ' : 'Auth Role'}</th>
                <th className="py-2 px-3">{lang === 'TH' ? 'จุดประสงค์การแจกพิมพ์' : 'Printing Reason / Purpose'}</th>
                <th className="py-2 px-3 font-mono">{lang === 'TH' ? 'ประทับควบคุม' : 'Watermark Deployed'}</th>
                <th className="py-2 px-3 text-right">Timestamp</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {prints.map((p) => (
                <tr key={p.id} className="hover:bg-slate-50/50 transition-colors">
                  <td className="py-3 px-3 font-mono text-slate-500 select-all">{p.id}</td>
                  <td className="py-3 px-3 font-bold text-slate-900 font-mono italic">{p.darNo}</td>
                  <td className="py-3 px-3 font-semibold">{p.printedBy}</td>
                  <td className="py-3 px-3">
                    <span className="bg-indigo-50 border border-indigo-200 text-indigo-700 px-1.5 py-0.5 rounded text-[10px]">
                      {p.printedByRole}
                    </span>
                  </td>
                  <td className="py-3 px-3 text-slate-600 font-medium">"{p.reason}"</td>
                  <td className="py-3 px-3 font-mono text-[9px] text-red-600 font-bold">
                    [CONTROLLED DOCUMENT] - FOR INTERNAL USE ONLY
                  </td>
                  <td className="py-3 px-3 text-right text-slate-400 font-mono">
                    {new Date(p.timestamp).toLocaleString(lang === 'TH' ? 'th-TH' : 'en-US')}
                  </td>
                </tr>
              ))}
              {prints.length === 0 && (
                <tr>
                  <td colSpan={7} className="text-center py-10 text-slate-400">
                    {lang === 'TH' ? 'ยังไม่มีประวัติต้นคุมจัดพิมพ์รายงานเข้าระบบ' : 'No recorded printing logs in system storage.'}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        )}

        {/* SUB TAB 3: MASTER AUDIT TRAIL */}
        {subTab === 'audits' && (
          <table className="w-full text-left text-xs text-slate-800">
            <thead>
              <tr className="border-b border-slate-200 text-slate-400 font-bold pb-2">
                <th className="py-2 px-3">Timestamp (UTC)</th>
                <th className="py-2 px-3">Action Type</th>
                <th className="py-2 px-3">{lang === 'TH' ? 'ผู้ปฏิบัติงาน' : 'Operated User'}</th>
                <th className="py-2 px-3">ISO Role</th>
                <th className="py-2 px-3">{lang === 'TH' ? 'ประวัติกิจกรรมการทำงานโดยสังเขป' : 'Action Details'}</th>
                <th className="py-2 px-3 text-right">IP Route Address</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {audits.map((a) => (
                <tr key={a.id} className="hover:bg-slate-50/50 transition-colors">
                  <td className="py-3 px-3 font-mono text-slate-500 leading-none">
                    <div className="flex items-center gap-1.5">
                      <Clock className="w-3 h-3 text-slate-400" />
                      <span>{new Date(a.timestamp).toLocaleString(lang === 'TH' ? 'th-TH' : 'en-US')}</span>
                    </div>
                  </td>
                  <td className="py-3 px-3">
                    <span className={`px-2 py-0.5 text-[10px] rounded font-bold ${
                      a.action.includes('Approve') ? 'bg-green-100 text-green-800' :
                      a.action.includes('Reject') ? 'bg-red-100 text-red-800' :
                      a.action.includes('Switch') ? 'bg-amber-100 text-amber-800' : 'bg-blue-100 text-blue-800'
                    }`}>
                      {a.action}
                    </span>
                  </td>
                  <td className="py-3 px-3 font-bold text-slate-900">{a.username}</td>
                  <td className="py-3 px-3 font-semibold text-slate-400">({a.role})</td>
                  <td className="py-3 px-3 text-slate-600 font-medium">"{a.details}"</td>
                  <td className="py-3 px-3 text-right font-mono text-slate-400">{a.ipAddress}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

      </div>
    </div>
  );
}
