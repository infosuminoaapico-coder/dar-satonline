import React, { useState } from 'react';
import { motion } from 'motion/react';
import { 
  FileSpreadsheet, 
  History, 
  Printer, 
  ArrowDownToLine, 
  Search, 
  Filter, 
  Clock, 
  CheckCircle,
  FileText
} from 'lucide-react';
import { DARForm, AuditTrail, PrintLog } from '../types/dar';

interface ReportAndAuditViewProps {
  dars: DARForm[];
  audits: AuditTrail[];
  prints: PrintLog[];
  lang: 'TH' | 'JP' | 'EN';
  translations: any;
  activeReportType: 'reports' | 'audit_logs';
}

export default function ReportAndAuditView({
  dars,
  audits,
  prints,
  lang,
  translations,
  activeReportType
}: ReportAndAuditViewProps) {
  const t = translations[lang];
  const [subTab, setSubTab] = useState<'master' | 'prints' | 'audits'>(activeReportType === 'audit_logs' ? 'audits' : 'master');
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [isExporting, setIsExporting] = useState(false);

  // Filter lists based on query & selects
  const filteredDars = dars.filter(d => {
    const docNo = d.documents[0]?.documentNo || '';
    const docName = d.documents[0]?.documentName || '';
    const darNoStr = d.darNo || '';
    const matchesQuery = docNo.toLowerCase().includes(searchQuery.toLowerCase()) || 
                         docName.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         darNoStr.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === 'all' || d.status === statusFilter;
    return matchesQuery && matchesStatus;
  });

  const handleExportMockExcel = () => {
    setIsExporting(true);
    setTimeout(() => {
      setIsExporting(false);
      alert(lang === 'TH' ? 'ระบบได้ทำการจัดทำชุดรายงาน Excel และดาวน์โหลดลงเครื่องของท่านเรียบร้อยแล้ว' : 'Excel spreadsheet generated and downloaded successfully.');
    }, 1500);
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center border-b border-slate-200 pb-3 gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-800 tracking-tight flex items-center gap-2">
            <FileSpreadsheet className="w-5 h-5 text-indigo-500" />
            {subTab === 'master' ? t.reports : subTab === 'prints' ? 'รายงานประวัติการจัดพิมพ์และกระจายเล่ม' : t.auditLogs}
          </h2>
          <p className="text-xs text-slate-500">
            {lang === 'TH' ? 'ดึงสถิติมุมมองระบบ ISO 9001 / IATF 16949 ทันที' : 'Audit logs registries and general statistcal overview reports'}
          </p>
        </div>

        {/* Local Tab bar selection */}
        <div className="flex bg-slate-100 p-1 rounded-xl">
          <button
            onClick={() => setSubTab('master')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${subTab === 'master' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-900'}`}
          >
            <FileText className="w-4 h-4 text-indigo-600" />
            {lang === 'TH' ? 'ทะเบียนคุมเอกสาร' : 'Document Register'}
          </button>
          <button
            onClick={() => setSubTab('prints')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${subTab === 'prints' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-900'}`}
          >
            <Printer className="w-4 h-4 text-emerald-600" />
            {lang === 'TH' ? 'ประวัติการพิมพ์ (DCC)' : 'Print History'}
          </button>
          <button
            onClick={() => setSubTab('audits')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${subTab === 'audits' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-900'}`}
          >
            <History className="w-4 h-4 text-indigo-600" />
            {t.auditLogs}
          </button>
        </div>
      </div>

      {/* Control Filters Toolbar */}
      <div className="flex flex-col md:flex-row gap-3 bg-white border border-slate-200 p-4 rounded-xl shadow-sm justify-between items-center">
        <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto items-stretch sm:items-center">
          {/* Searching input bar */}
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3 top-3 text-slate-400 pointer-events-none" />
            <input
              type="text"
              placeholder={translations[lang].searchPlaceholder}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9 pr-4 py-2 text-xs border border-slate-300 rounded-lg w-full sm:w-64 focus:outline-none focus:ring-1 focus:ring-indigo-500 bg-slate-50"
            />
          </div>

          {/* Filtering status dropdown */}
          {subTab === 'master' && (
            <div className="flex items-center gap-2">
              <Filter className="w-4 h-4 text-slate-400 invisible sm:visible shrink-0" />
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="border border-slate-300 rounded-lg py-2 px-3 text-xs focus:outline-none focus:ring-1 focus:ring-indigo-500 bg-slate-50"
              >
                <option value="all">{lang === 'TH' ? 'แสดงสถานะทั้งหมด' : 'All Statuses'}</option>
                <option value="approved">{translations[lang].statusApproved}</option>
                <option value="pending_approval">{translations[lang].statusPendingApproval}</option>
                <option value="pending_dcc">{translations[lang].statusPendingDcc}</option>
                <option value="pending_qmr">{translations[lang].statusPendingQmr}</option>
                <option value="rejected">{translations[lang].statusRejected}</option>
              </select>
            </div>
          )}
        </div>

        {/* Statistical Action layout triggers */}
        <button
          onClick={handleExportMockExcel}
          disabled={isExporting}
          className="w-full md:w-auto px-4 py-2 bg-slate-900 hover:bg-slate-800 disabled:opacity-50 text-white text-xs font-bold rounded-lg flex items-center justify-center gap-2 transition-colors cursor-pointer"
        >
          <ArrowDownToLine className="w-4 h-4" />
          <span>{isExporting ? 'Exporting Spreadsheet...' : t.excelExport}</span>
        </button>
      </div>

      {/* Main Grid display table depending on active sub-tab category */}
      <div className="bg-white border border-slate-200 rounded-2xl shadow-sm p-6 overflow-x-auto">
        
        {/* SUB TAB 1: MASTER DOCUMENT REGISTERS */}
        {subTab === 'master' && (
          <table className="w-full text-left text-xs text-slate-800">
            <thead>
              <tr className="border-b border-slate-200 text-slate-400 font-bold pb-2">
                <th className="py-2 px-3">DAR No.</th>
                <th className="py-2 px-3">{lang === 'TH' ? 'รหัสกลุ่มเอกสาร' : 'Document No.'}</th>
                <th className="py-2 px-3">{lang === 'TH' ? 'ชื่อเอกสาร / คู่อริประกอบ' : 'Document Title'}</th>
                <th className="py-2 px-3 text-center">Rev.</th>
                <th className="py-2 px-3">{lang === 'TH' ? 'ฝ่ายร้องเสนอ' : 'Department/Section'}</th>
                <th className="py-2 px-3">{lang === 'TH' ? 'วันที่ประกาศบังคับใช้' : 'Effective date'}</th>
                <th className="py-2 px-3 text-right">{lang === 'TH' ? 'สถานะขอบเขต' : 'Log Status'}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredDars.map((dar) => (
                <tr key={dar.id} className="hover:bg-slate-50/50 transition-colors">
                  <td className="py-3 px-3 font-mono font-bold text-slate-800">{dar.darNo}</td>
                  <td className="py-3 px-3 font-semibold text-slate-900">{dar.documents[0]?.documentNo || 'N/A'}</td>
                  <td className="py-3 px-3">
                    <div className="font-bold text-slate-700">{dar.documents[0]?.documentName || 'No item details'}</div>
                    <p className="text-[10px] text-slate-400 line-clamp-1 italic">"{dar.documents[0]?.details || 'N/A'}"</p>
                  </td>
                  <td className="py-3 px-3 text-center font-mono font-bold bg-slate-50 border border-slate-100 rounded">
                    {dar.documents[0]?.revision || '00'}
                  </td>
                  <td className="py-3 px-3">
                    <div className="font-medium">{dar.department}</div>
                    <span className="text-[10px] text-slate-400">{dar.section}</span>
                  </td>
                  <td className="py-3 px-3 font-mono font-bold text-slate-700">
                    {dar.dccChecklist?.effectiveDate || (dar.status === 'approved' ? 'Instant Action' : 'Pending Approving')}
                  </td>
                  <td className="py-3 px-3 text-right">
                    <span className={`px-2 py-1 rounded text-[9px] font-bold border ${
                      dar.status === 'approved' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' :
                      dar.status === 'rejected' ? 'bg-rose-50 text-rose-700 border-rose-200' :
                      dar.status === 'draft' ? 'bg-slate-100 text-slate-700 border-slate-200' :
                      'bg-blue-50 text-blue-700 border-blue-200'
                    }`}>
                      {dar.status === 'approved' ? t.statusApproved :
                       dar.status === 'pending_approval' ? t.statusPendingApproval :
                       dar.status === 'pending_dcc' ? t.statusPendingDcc :
                       dar.status === 'pending_qmr' ? t.statusPendingQmr :
                       dar.status === 'rejected' ? t.statusRejected :
                       dar.status === 'not_approved' ? t.statusNotApproved : t.statusDraft}
                    </span>
                  </td>
                </tr>
              ))}
              {filteredDars.length === 0 && (
                <tr>
                  <td colSpan={7} className="text-center py-10 text-slate-400">
                    {lang === 'TH' ? 'ไม่มีข้อมูลสถิติตามตัวเลือกสะกดคำนี้' : 'No record entries matching your selection.'}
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
