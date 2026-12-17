import React, { useState } from 'react';
import { motion } from 'motion/react';
import { 
  Settings, 
  Mail, 
  Send, 
  Eye, 
  Layout, 
  Network, 
  Database, 
  CheckCircle, 
  Cpu,
  Clock,
  Unlock
} from 'lucide-react';
import { User } from '../types/dar';
import { auth } from '../firebase';
import { recordAuditEvent } from '../services/firebaseService';
import { createUniqueId } from '../utils/uniqueId';

interface SystemSettingsViewProps {
  currentUser: User;
  lang: 'TH' | 'JP' | 'EN';
  translations: any;
}

export default function SystemSettingsView({
  currentUser,
  lang,
  translations
}: SystemSettingsViewProps) {
  const t = translations[lang];
  const [companyName, setCompanyName] = useState('บริษัท ซูมิโน อาปิโก(ไทยแลนด์) จำกัด (SUMINO AAPICO(Thailand) CO., LTD.)');
  const [activeMailTemplate, setActiveMailTemplate] = useState<'new_request' | 'approved' | 'rejected' | 'recalled'>('new_request');
  const [smtpServer, setSmtpServer] = useState('smtp.sumino-aapico.com');
  const [smtpPort, setSmtpPort] = useState('587');
  const [sentMailAlert, setSentMailAlert] = useState<string | null>(null);

  const simulateMailTrigger = () => {
    setSentMailAlert(activeMailTemplate);
    setTimeout(() => {
      setSentMailAlert(null);
    }, 4000);

    recordAuditEvent({
      id: createUniqueId('log'),
      timestamp: new Date().toISOString(),
      userId: currentUser.id,
      username: currentUser.username,
      role: currentUser.role,
      action: 'Trigger Simulated Email Notification',
      details: `ส่งอีเมลแจ้งเตือนแม่แบบระบบ [${activeMailTemplate.toUpperCase()}] ผ่าน SMTP: ${smtpServer}:${smtpPort}`,
      ipAddress: '127.0.0.1'
    }).catch(err => console.error(err));
  };

  // Professional Email Templates
  const renderMailTemplateHTML = () => {
    switch (activeMailTemplate) {
      case 'new_request':
        return (
          <div className="bg-slate-50 border border-slate-200 p-6 rounded-xl font-sans max-w-xl mx-auto space-y-4 text-xs text-slate-800">
            <div className="border-b border-indigo-200 pb-3 flex justify-between items-center bg-[#1e3a8a] text-white p-3 rounded-lg">
              <span className="font-extrabold tracking-wide">SUMINO AAPICO Document Control Notification</span>
              <span className="text-[10px] bg-indigo-500/30 px-2 py-0.5 rounded font-mono font-bold">New DAR Issued</span>
            </div>
            
            <p className="font-medium text-[13px] text-slate-900 leading-tight">เรียน แขนงงานตรวจสอบและหัวหน้าฝ่ายปฏิบัติการ,</p>
            <p className="leading-relaxed">
              มีเอกสารร้องขอฉบับสำคัญยื่นเสนอลงระบบ เพื่อขออนุมัติขึ้นทะเบียน/แก้ไขหมายเลข รหัสกลุ่มงาน DAR ของฝ่าย QMS :
            </p>

            <div className="bg-white border border-slate-100 p-3 rounded-lg space-y-1.5 font-mono text-[11px] text-slate-700 shadow-sm">
              <div>• <strong>เลขที่ใบ DAR No :</strong> <span className="text-blue-800 font-bold">DAR-2026-0004</span></div>
              <div>• <strong>หมายเลขเอกสารเป้าหมาย :</strong> <span>WI-PD1-002</span></div>
              <div>• <strong>ชื่อเอกสาร :</strong> <span>ขั้นตอนการเซ็ตอัพอุณหภูมิความปลอดภัยสำหรับปั๊มขึ้นรูปโครงรถยนต์</span></div>
              <div>• <strong>ผู้ร้องเสนอขอ :</strong> <span>สมชาย สมดี (Production - PD1)</span></div>
              <div>• <strong>วัตถุประสงค์ :</strong> <span className="bg-amber-100 px-1 py-0.5 text-amber-800 rounded font-bold text-[9px]">ขอแก้ไข (Revised)</span></div>
            </div>

            <p className="leading-relaxed">
              กรุณาเข้าสู่ระบบคุมเอกสาร DAR Online System ทันที เพื่อตรวจสอบความสอดคล้อง ข้อคิดเห็น และลงนาม Checked by / Approved บังคับใช้หน้างานต่อไป:
            </p>

            <div className="text-center py-2">
              <a href="#" className="inline-block bg-blue-600 hover:bg-blue-700 text-white font-bold px-5 py-2.5 rounded-lg shadow-sm">
                เข้าสู่หน้าอนุมัติเดี๋ยวนี้ (Open DAR System Portal)
              </a>
            </div>

            <div className="border-t border-slate-100 pt-3 text-[10px] text-slate-400 font-mono">
              <div>This is automated ISO-9001:2015 notification dispatch. Please do not reply directly.</div>
              <div>SUMINO AAPICO QMS DCC Center, Tel: EXT 805</div>
            </div>
          </div>
        );
      case 'approved':
        return (
          <div className="bg-slate-50 border border-slate-200 p-6 rounded-xl font-sans max-w-xl mx-auto space-y-4 text-xs text-slate-800">
            <div className="border-b border-emerald-200 pb-3 flex justify-between items-center bg-emerald-800 text-white p-3 rounded-lg">
              <span className="font-extrabold tracking-wide">SUMINO AAPICO Document Control System</span>
              <span className="text-[10px] bg-emerald-500/30 px-2 py-0.5 rounded font-mono font-bold">Document Fully Approved</span>
            </div>
            
            <p className="font-medium text-[13px] text-slate-900 leading-tight">เรียน ทุกฝ่าย / ผู้นำฝ่ายงาน QMS และไลน์ผลิต (DCC Concerns),</p>
            <p className="leading-relaxed">
              แจ้งผลการรับรองระบบ: ใบกำกับสถานะ DAR และเอกสารควบคุมขั้นตอนปฏิบัติงานได้รับการลงนามอนุมัติเสร็จสิ้นโดย <strong className="text-emerald-700">QMR Representative</strong> มีผลบังคับใช้ (Effective Date) บัดนี้:
            </p>

            <div className="bg-white border border-slate-100 p-3 rounded-lg space-y-1.5 font-mono text-[11px] text-slate-700 shadow-sm">
              <div>• <strong>เลขที่ลงทะเบียน DAR :</strong> <span className="text-emerald-800 font-bold">DAR-2026-0001</span></div>
              <div>• <strong>รหัสเอกสารใหม่ :</strong> <span className="font-bold">WI-PD2-099 Rev.00</span></div>
              <div>• <strong>วันที่ประกาศมีผลบังคับใช้ :</strong> <span className="bg-emerald-100 px-1.5 py-0.5 text-emerald-800 rounded font-bold">2026-05-18 (Receive + 7 days)</span></div>
            </div>

            <p className="leading-relaxed">
              <strong>ข้อชี้แนะ DCC:</strong> กรุณาดำเนินการย้าย Soft file ขึ้นระบบโฟลเดอร์หลัก \\SAT-100\Sumino-aapico\QMS\01. DCC\ ตามประเภทของแผนก และดำเนินการกระจายเล่มให้กับเจ้าหน้าที่ประจำจุดปฏิบัติงานต่างๆ
            </p>

            <div className="border-t border-slate-100 pt-3 text-[10px] text-slate-400 font-mono">
              <div>ISO compliance notification auto-service. SUMINO AAPICO QMS.</div>
            </div>
          </div>
        );
      case 'rejected':
        return (
          <div className="bg-slate-50 border border-slate-200 p-6 rounded-xl font-sans max-w-xl mx-auto space-y-4 text-xs text-slate-800">
            <div className="border-b border-rose-205 pb-3 flex justify-between items-center bg-rose-700 text-white p-3 rounded-lg">
              <span className="font-extrabold tracking-wide">SUMINO AAPICO Document Action Request</span>
              <span className="text-[10px] bg-rose-500/30 px-2 py-0.5 rounded font-mono font-bold">DAR Returned/Rejected</span>
            </div>
            
            <p className="font-medium text-[13px] text-slate-900 leading-tight">เรียน ผู้เสนอรายงานคำร้องด้านเอกสาร,</p>
            <p className="leading-relaxed">
              เอกสารเลขที่ <strong className="text-rose-700 font-mono">DAR-2026-0002</strong> รายการแก้ไข WI-PD1-003 <strong className="text-rose-600 font-bold">"ไม่ผ่านเกณฑ์การพิจารณาตรวจสอบ"</strong> เนื่องจากคำชี้แนะความเห็นดังต่อไปนี้:
            </p>

            <div className="bg-amber-50 border border-amber-200 p-3.5 rounded-lg text-amber-900 font-serif leading-relaxed italic shadow-inner">
              "กรุณาตรวจสอบขอบเขตเลขที่ของเอกสาร และประเภทของการทบทวน (Related lists) ให้ครบถ้วน ในส่วน PFMEA ของผลิตภัณฑ์ ประสานวิศวกรฝ่ายผลิตอีกครั้งก่อนยื่นจัดทำบัญชีกระจาย"
            </div>

            <p className="leading-relaxed">
              กรุณาเข้าสู่ระบบ ตรวจร่าง และบันทึกแก้ไข (Edit layout draft) เพื่อเสนอเรื่องผ่านด่านเซ็นชื่อ Checked/Approved ใหม่อีกครั้งต่อไปในคิวของด DCC
            </p>

            <div className="border-t border-slate-100 pt-3 text-[10px] text-slate-400 font-mono">
              <div>SUMINO QMS DCC Alert Dispatch.</div>
            </div>
          </div>
        );
      case 'recalled':
        return (
          <div className="bg-slate-50 border border-slate-200 p-6 rounded-xl font-sans max-w-xl mx-auto space-y-4 text-xs text-slate-800">
            <div className="border-b border-slate-300 pb-3 flex justify-between items-center bg-zinc-800 text-white p-3 rounded-lg">
              <span className="font-extrabold tracking-wide">SUMINO AAPICO Obsolete Document Recall Alert</span>
              <span className="text-[10px] bg-zinc-500/30 px-2 py-0.5 rounded font-mono font-bold">Obsolete Action Required</span>
            </div>
            
            <p className="font-medium text-[13px] text-slate-900 leading-tight">เรียน หัวหน้าแผนกผู้ถือครองสำเนากระดาษแจกจ่าย (Controlled copy),</p>
            <p className="leading-relaxed">
              เนื่องจากขณะนี้ รหัสเอกสาร <strong className="text-slate-900">WI-PD1-003</strong> ได้ปรับปรุงสู่ <strong className="text-blue-700 font-semibold">Revision 05</strong> เรียบร้อยแล้ว ขอความร่วมมือในการนำส่งคืนสำเนารหัสรุ่นก่อนหน้า (Revision 04) กลับคืนศูนย์ควบคุม DCC เพื่อทำลายและบันทึกประวัติการขอกู้คืนเอกสาร:
            </p>

            <div className="bg-rose-50 border border-rose-100 p-3 rounded-lg text-rose-950 font-bold">
              ⚠️ ห้ามนำเล่มรุ่นเก่ารหัส Revision 04 มาประยุกต์ปฏิบัติงานคุมไลน์ผลิตโดยเด็ดขาด ป้องกันความคลาดเคลื่อนระบบ ISO
            </div>

            <p className="leading-relaxed">
              กรุณาลงนามทำลายกู้เอกสารทางออนไลน์ที่หน้าระบบควบคุม (Recall page) เมื่อเจ้าหน้าที่ DCC ไปเก็บเล่มจริง
            </p>

            <div className="border-t border-slate-100 pt-3 text-[10px] text-slate-400 font-mono">
              <div>SUMINO QMS Document Security & Audit. Standard-7.5.3</div>
            </div>
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center pb-4 border-b border-slate-100">
        <div>
          <h2 className="text-xl font-bold text-slate-800 tracking-tight flex items-center gap-2">
            <Settings className="w-5 h-5 text-indigo-500" />
            {t.settings}
          </h2>
          <p className="text-xs text-slate-500">
            {lang === 'TH' ? 'ตั้งค่าระบบ นิเวศควบคุม SMTP และแบบจำลองการสื่อสารองค์กร' : 'System configuration & Notification layout settings'}
          </p>
        </div>
      </div>

      {/* Grid Layout settings */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left column settings settings */}
        <div className="lg:col-span-4 bg-white border border-slate-200 p-5 rounded-2xl shadow-sm space-y-4">
          <h3 className="font-bold text-slate-800 text-sm flex items-center gap-2 border-b border-slate-100 pb-2">
            <Layout className="w-4 h-4 text-indigo-500" />
            {lang === 'TH' ? 'โครงสร้างพื้นผิวข้อมูลเอกสาร' : 'Document configuration'}
          </h3>

          <div className="space-y-3.5 text-xs text-slate-700">
            <div className="flex flex-col gap-1">
              <label className="font-bold">ชื่อองค์กร (TH/EN On Paper):</label>
              <input
                type="text"
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                className="border border-slate-300 rounded px-2.5 py-1.5 focus:outline-none focus:ring-1 focus:ring-indigo-500 bg-slate-50"
              />
            </div>

            <div className="flex flex-col gap-1">
              <label className="font-bold">SMTP Default Relayer Host:</label>
              <input
                type="text"
                value={smtpServer}
                onChange={(e) => setSmtpServer(e.target.value)}
                className="border border-slate-300 rounded px-2.5 py-1.5 focus:outline-none focus:ring-1 focus:ring-indigo-500 bg-slate-50 font-mono text-[10px]"
              />
            </div>

            <div className="flex flex-col gap-1">
              <label className="font-bold">SMTP Port (SSL/TLS):</label>
              <input
                type="text"
                value={smtpPort}
                onChange={(e) => setSmtpPort(e.target.value)}
                className="border border-slate-300 rounded px-2.5 py-1.5 focus:outline-none focus:ring-1 focus:ring-indigo-500 bg-slate-50 font-mono text-[10px]"
              />
            </div>
          </div>

          <div className="p-3 bg-indigo-50 border border-indigo-100 text-[10px] text-indigo-950 rounded-lg space-y-1">
            <strong className="font-bold">ระบบขึ้นทะเบียนอัตโนมัติ (DCC Automation Logic):</strong>
            <p className="leading-relaxed">สูตรคำนวณวันควบคุม: มีผลบังคับใช้ (Effective Date) คือ วันที่ลงทะเบียน + 7 วันทำการถัดไป</p>
          </div>

          <div className="border-t border-slate-100 pt-3.5 flex flex-col gap-2">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest flex items-center gap-1">
              <Cpu className="w-3.5 h-3.5 text-slate-500" />
              <span>Sandbox Technical info</span>
            </span>
            <div className="grid grid-cols-2 gap-2 text-[10px] font-mono p-2.5 bg-slate-50 border border-slate-100 rounded text-slate-500">
              <div>Port Bind:</div>
              <div className="text-slate-900 font-bold">3000</div>
              <div>HMR socket:</div>
              <div className="text-slate-900">Disabled</div>
              <div>Node Engine:</div>
              <div className="text-slate-900">ES Module</div>
              <div>Storage engine:</div>
              <div className="text-slate-900 font-bold">
                {auth.currentUser ? 'Firebase Firestore' : 'Firebase + Local Sync'}
              </div>
            </div>
          </div>
        </div>

        {/* Right column: Interactive email notification sandbox templates */}
        <div className="lg:col-span-8 bg-white border border-slate-200 p-5 rounded-2xl shadow-sm space-y-4">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 border-b border-slate-100 pb-2">
            <h3 className="font-bold text-slate-800 text-sm flex items-center gap-2">
              <Mail className="w-4 h-4 text-indigo-500" />
              {lang === 'TH' ? 'แซนด์บ็อกซ์ แม่แบบอีเมลแจ้งเตือนการเปลี่ยนสถานะ' : 'SMTP Email Template Sandbox Simulator'}
            </h3>
            
            <div className="flex bg-slate-100 p-0.5 rounded-lg text-[10px] font-semibold">
              <button
                onClick={() => setActiveMailTemplate('new_request')}
                className={`px-2 py-1 rounded transition-all ${activeMailTemplate === 'new_request' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-400'}`}
              >
                New Request
              </button>
              <button
                onClick={() => setActiveMailTemplate('approved')}
                className={`px-2 py-1 rounded transition-all ${activeMailTemplate === 'approved' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-400'}`}
              >
                Approved
              </button>
              <button
                onClick={() => setActiveMailTemplate('rejected')}
                className={`px-2 py-1 rounded transition-all ${activeMailTemplate === 'rejected' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-400'}`}
              >
                Rejected
              </button>
              <button
                onClick={() => setActiveMailTemplate('recalled')}
                className={`px-2 py-1 rounded transition-all ${activeMailTemplate === 'recalled' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-400'}`}
              >
                Recall Warning
              </button>
            </div>
          </div>

          <p className="text-xs text-slate-500 leading-relaxed">
            {lang === 'TH' ? 'ระบบ DAR Online จะส่งคำสั่งเรียกใช้เมลอัตโนมัติ ไปยัง SMTP ทันทีเมื่อผู้ใช้งาน ขยับ อนุมัติ ปฏิเสธ หรือเริ่มประกาศจัดจำหน่ายสำเนาควบคุมและทวงคืนชิ้นกระดาษเก่าตามเกณฑ์ ISO' : 'Tests how systems dispatch HTML templates automatically onto corporate smtp ports on events.'}
          </p>

          <div className="border border-slate-200 p-4 rounded-2xl bg-amber-50/10 min-h-[300px]">
            {renderMailTemplateHTML()}
          </div>

          {sentMailAlert && (
            <div className="p-3 bg-green-50 border border-green-200 text-green-700 text-xs rounded-xl flex items-center gap-2 animate-bounce">
              <CheckCircle className="w-4 h-4 text-green-600" />
              <span>
                {lang === 'TH' 
                  ? `[Simulated SMTP Success] ส่งสัญญาณอีเมลผ่านช่องส่ง ${smtpServer}:${smtpPort} คิวแม่แบบ: [${sentMailAlert.toUpperCase()}] สำเร็จ!` 
                  : `Automated testing notice: template [${sentMailAlert.toUpperCase()}] successfully fired.`}
              </span>
            </div>
          )}

          <div className="flex justify-end gap-2 text-xs pt-1">
            <button
              onClick={simulateMailTrigger}
              className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-lg flex items-center gap-1.5 transition-colors shadow-sm cursor-pointer"
            >
              <Send className="w-3.5 h-3.5" />
              <span>{lang === 'TH' ? 'ทดสอบยิงอีเมลเข้าระบบจำลอง' : 'Test Dispatch Simulated Email'}</span>
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}
