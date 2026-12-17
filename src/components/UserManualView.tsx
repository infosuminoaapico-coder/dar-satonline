import React, { useState } from 'react';
import { motion } from 'motion/react';
import { 
  ArrowLeft, 
  BookOpen, 
  UserCheck, 
  FileText, 
  Activity, 
  CheckCircle2, 
  Upload, 
  ChevronRight, 
  ShieldCheck, 
  Smartphone, 
  MousePointerClick,
  Info
} from 'lucide-react';

interface UserManualViewProps {
  onBack: () => void;
  lang: 'TH' | 'JP';
}

export default function UserManualView({ onBack, lang }: UserManualViewProps) {
  const [activeStep, setActiveStep] = useState<number>(0);

  const steps = [
    {
      id: 0,
      titleTh: '1. การลงชื่อเข้าใช้งานระบบ (Login System)',
      titleEng: '1. Accessing & Logging into the Portal',
      icon: <UserCheck className="w-5 h-5 text-blue-500" />,
      contentTh: (
        <div className="space-y-4">
          <p className="text-slate-300 leading-relaxed">
            ท่านสามารถเข้าใช้งานระบบคลังควบคุมคุณภาพเอกสารและอนุมัติออนไลน์โดยใช้ข้อมูลระบุตัวตนของคุณตามขั้นตอนต่อไปนี้:
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 pt-1">
            <div className="bg-slate-900/80 p-4 rounded-xl border border-slate-800">
              <span className="text-blue-400 font-extrabold text-[10px] uppercase font-mono bg-blue-950/80 px-2 py-0.5 rounded-full">ขั้นตอนที่ 1</span>
              <h4 className="text-white font-bold text-xs mt-2 mb-1">กรอกรหัสพนักงานพอร์ทัล</h4>
              <p className="text-slate-400 text-[10.5px] leading-normal">
                ระบุหมายเลขประจำตัวพนักงานขึ้นต้นด้วยตัวพิมพ์ใหญ่ (เช่น <code className="text-blue-300 font-mono font-bold">SAT0396</code> สำหรับเจ้าหน้าที่ DCC หรือ <code className="text-blue-300 font-mono font-bold">SAT0615</code> สำหรับ QMR) ลงในช่องรหัสพนักงาน
              </p>
            </div>
            
            <div className="bg-slate-900/80 p-4 rounded-xl border border-slate-800">
              <span className="text-blue-400 font-extrabold text-[10px] uppercase font-mono bg-blue-950/80 px-2 py-0.5 rounded-full">ขั้นตอนที่ 2</span>
              <h4 className="text-white font-bold text-xs mt-2 mb-1">รหัสผ่านสำหรับเริ่มต้นใช้งาน</h4>
              <p className="text-slate-400 text-[10.5px] leading-normal">
                หากเป็นการลงทะเบียนรอบแรก รหัสผ่านเริ่มต้นคือ <strong>"รหัสพนักงานของท่านเอง"</strong> เช่น หากรหัสพนักงานคือ SAT0396 รหัสผ่านเข้าครั้งแรกก็คือ SAT0396
              </p>
            </div>

            <div className="bg-slate-900/80 p-4 rounded-xl border border-slate-800 col-span-1 md:col-span-2">
              <span className="text-amber-400 font-extrabold text-[10px] uppercase font-mono bg-amber-950/80 px-2 py-0.5 rounded-full flex items-center gap-1 w-max">
                <ShieldCheck className="w-3 h-3" /> ข้อกำหนดความปลอดภัยไอที ISO 9001:2015
              </span>
              <h4 className="text-white font-bold text-xs mt-2 mb-1">การเปลี่ยนรหัสผ่านบังคับในเซสชั่นแรก</h4>
              <p className="text-slate-400 text-[10.5px] leading-normal">
                ระบบจะนำท่านเข้าสู่ฟอร์มกำหนดรหัสผ่านใหม่ทันที (Force Password Reset) บังคับตั้งค่ารหัสโดย: ตัวอักษรอย่างน้อย 8 ตัว, มีตัวอักษรพิมพ์ใหญ่ (A-Z), ตัวเลข (0-9) และสัญลักษณ์พิเศษ (เช่น @, #, $, !) เพื่อความปลอดภัยสูงสุด
              </p>
            </div>
          </div>
          <div className="p-3 bg-blue-950/40 border border-blue-900/40 rounded-xl text-slate-300 text-[11px] leading-relaxed flex gap-2">
            <Info className="w-4 h-4 text-blue-400 shrink-0 mt-0.5" />
            <span>
              <strong>ผู้ใช้ทดสอบสำหรับการพิจารณา:</strong> สิทธิ์ QMR: <code className="text-sky-300 bg-slate-950 px-1 py-0.5 rounded font-mono">SAT0615</code> | สิทธิ์ DCC เจ้าหน้าที่ควบคุม: <code className="text-sky-300 bg-slate-950 px-1 py-0.5 rounded font-mono">SAT0396</code> | สิทธิ์หัวหน้างาน (Approver): <code className="text-sky-300 bg-slate-950 px-1 py-0.5 rounded font-mono">SAT0016</code>
            </span>
          </div>
        </div>
      ),
      contentEng: (
        <div className="space-y-4">
          <p className="text-slate-300 leading-relaxed">
            Securely access the online quality system dashboard following these initial security steps:
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 pt-1">
            <div className="bg-slate-900/80 p-4 rounded-xl border border-slate-800">
              <span className="text-blue-400 font-extrabold text-[10px] uppercase font-mono bg-blue-950/80 px-2 py-0.5 rounded-full">Step 1</span>
              <h4 className="text-white font-bold text-xs mt-2 mb-1">Employee ID Credentials</h4>
              <p className="text-slate-400 text-[10.5px] leading-normal">
                Type your corporate employee identification sequence in capital letters (e.g., <code className="text-blue-300 font-mono font-bold">SAT0396</code> for DCC agent or <code className="text-blue-300 font-mono font-bold">SAT0615</code> for QMR).
              </p>
            </div>
            
            <div className="bg-slate-900/80 p-4 rounded-xl border border-slate-800">
              <span className="text-blue-400 font-extrabold text-[10px] uppercase font-mono bg-blue-950/80 px-2 py-0.5 rounded-full">Step 2</span>
              <h4 className="text-white font-bold text-xs mt-2 mb-1">Default Initial Password</h4>
              <p className="text-slate-400 text-[10.5px] leading-normal">
                If logging in for the first time, your password is identical to your **Employee ID**. (e.g., if ID is SAT0396, the default password is also SAT0396).
              </p>
            </div>

            <div className="bg-slate-900/80 p-4 rounded-xl border border-slate-800 col-span-1 md:col-span-2">
              <span className="text-amber-400 font-extrabold text-[10px] uppercase font-mono bg-amber-950/80 px-2 py-0.5 rounded-full flex items-center gap-1 w-max">
                <ShieldCheck className="w-3 h-3" /> ISO 9001 Network Security Compliance
              </span>
              <h4 className="text-white font-bold text-xs mt-2 mb-1">Mandatory First-Time Password Reset</h4>
              <p className="text-slate-400 text-[10.5px] leading-normal">
                The portal automatically forwards you to the password reset form. Your new passphrase must be at least 8 characters long, containing 1 uppercase (A-Z), 1 numeric digit (0-9), and 1 special symbol (e.g., @, #, $, !).
              </p>
            </div>
          </div>
        </div>
      )
    },
    {
      id: 1,
      titleTh: '2. การระบุโปรไฟล์และอัปโหลดลายเซ็นดิจิทัล (Digital Signature)',
      titleEng: '2. Profile Settings & Uploading Digital Signatures',
      icon: <Upload className="w-5 h-5 text-emerald-500" />,
      contentTh: (
        <div className="space-y-4">
          <p className="text-slate-300 leading-relaxed">
            สิทธิ์ดิจิทัลและการลงนามอนุมัติจำต้องระบุรูปลายมือชื่ออิเล็กทรอนิกส์ในพอร์ทัลก่อนยื่นหรืออนุมัติเอกสาร DAR:
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 pt-1">
            <div className="bg-slate-900/80 p-4 rounded-xl border border-slate-800">
              <span className="text-emerald-400 font-extrabold text-[10px] uppercase font-mono bg-emerald-950/80 px-2 py-0.5 rounded-full flex items-center gap-1 w-max">
                <MousePointerClick className="w-3 h-3" /> วิธีวาดลายมือชื่อด้วยบอร์ดพอร์ตรูปภาพ
              </span>
              <h4 className="text-white font-bold text-xs mt-2 mb-1">เริ่มวาดลายนามด้วยตนเอง</h4>
              <p className="text-slate-400 text-[10.5px] leading-normal">
                เข้าสู่เมนู <strong>"ข้อมูลโปรไฟล์ส่วนตัว" (Profile)</strong> จากนั้นกดปุ่ม <strong>"เริ่มวาดลายมือชื่อ"</strong> และลากพู่กันเพื่อวาดลายเซ็นสดของคุณบนหน้าจอ จากนั้นกดบันทึกใช้งานโดยตรง
              </p>
            </div>

            <div className="bg-slate-900/80 p-4 rounded-xl border border-slate-800">
              <span className="text-emerald-400 font-extrabold text-[10px] uppercase font-mono bg-emerald-950/80 px-2 py-0.5 rounded-full flex items-center gap-1 w-max">
                <Smartphone className="w-3 h-3" /> วิธีใหม่: อัปโหลดรูปลายเซ็นโดยตรง
              </span>
              <h4 className="text-white font-bold text-xs mt-2 mb-1">โหลดไฟล์รูปถ่ายลายเซ็นพนักงาน</h4>
              <p className="text-slate-400 text-[10.5px] leading-normal">
                หากมีรูปลายเซ็นจากโทรศัพท์มือถือ หรือกระดาษที่เซ็นจริงแล้วแสกน สามารถกดปุ่ม <strong>"อัปโหลดรูปลายเซ็น"</strong> เพื่อสวมรูปภาพ (.png, .jpg, .svg) ลายเซ็นให้คมชัดและดูดีที่สุดในระบบได้ทันที
              </p>
            </div>
          </div>
          <div className="p-3.5 bg-emerald-950/20 border border-emerald-900/30 rounded-xl text-slate-300 text-[11px] leading-relaxed">
            💡 ลายเซ็นส่วนตัวพนักงานจะถูกผูกกับระบบฐานข้อมูลคลาวด์และใช้งานในการลงลายเซ็นอนุมัติฟอร์ม DAR ในขั้นตอนต่างๆ โดยอัตโนมัติอย่างถูกต้อง
          </div>
        </div>
      ),
      contentEng: (
        <div className="space-y-4">
          <p className="text-slate-300 leading-relaxed">
            Your e-Signature is critical for workflow approvals. You can register your signature in two primary ways:
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 pt-1">
            <div className="bg-slate-900/80 p-4 rounded-xl border border-slate-800">
              <span className="text-emerald-400 font-extrabold text-[10px] uppercase font-mono bg-emerald-950/80 px-2 py-0.5 rounded-full flex items-center gap-1 w-max">
                <MousePointerClick className="w-3 h-3" /> Method A: Draw Directly
              </span>
              <h4 className="text-white font-bold text-xs mt-2 mb-1">Canvas Drawing Tool</h4>
              <p className="text-slate-400 text-[10.5px] leading-normal">
                Navigate to <strong>"Profile Details"</strong> screen. Click <strong>"Draw Digital Sign"</strong>, use your mouse pointer, tablet stylus, or mobile touchscreen to write, and save.
              </p>
            </div>

            <div className="bg-slate-900/80 p-4 rounded-xl border border-slate-800">
              <span className="text-emerald-400 font-extrabold text-[10px] uppercase font-mono bg-emerald-950/80 px-2 py-0.5 rounded-full flex items-center gap-1 w-max">
                <Smartphone className="w-3 h-3" /> Method B: Upload Image File
              </span>
              <h4 className="text-white font-bold text-xs mt-2 mb-1">Scan or Photo Upload</h4>
              <p className="text-slate-400 text-[10.5px] leading-normal">
                Alternatively, prepare a photographed signature on white paper. Click <strong>"Upload Signature Image"</strong> in your profile, pick the file (.png or .jpg), and update to use it.
              </p>
            </div>
          </div>
        </div>
      )
    },
    {
      id: 2,
      titleTh: '3. การเขียนและส่งเอกสารฟอร์มดำเนินการ (Create DAR Request)',
      titleEng: '3. Writing and Filing a DAR Form Request',
      icon: <FileText className="w-5 h-5 text-indigo-500" />,
      contentTh: (
        <div className="space-y-4">
          <p className="text-slate-300 leading-relaxed">
            ผู้ปฏิบัติงานที่ต้องการแจ้งดำเนินการ ขึ้นทะเบียนพอร์ทัล, ปรับปรุง, ยกเลิก หรือพิมพ์เอกสารควบคุมคุณภาพ ดำเนินการตามคู่มือนี้:
          </p>
          <div className="space-y-2 text-slate-300 text-[11px]">
            <div className="flex items-start gap-2">
              <span className="bg-slate-800 text-white font-mono w-5 h-5 rounded-full flex items-center justify-center font-bold text-[10px] shrink-0">1</span>
              <div>
                <strong>คลิกเริ่มคำขอใหม่:</strong> กดปุ่ม <span className="bg-[#0f172a] text-xs text-white border border-slate-800 px-2 py-0.5 rounded-md font-bold">+ สร้างคำร้อง DARใหม่</span> ที่หัวข้อด้านขวาบนของระบบ
              </div>
            </div>
            
            <div className="flex items-start gap-2">
              <span className="bg-slate-800 text-white font-mono w-5 h-5 rounded-full flex items-center justify-center font-bold text-[10px] shrink-0">2</span>
              <div>
                <strong>กรอกรายละเอียดวัตถุประสงค์ (Objectives):</strong> ระบุว่าท่านกำลังขอดำเนินการเรื่องใด เช่น <span className="text-emerald-400">ขึ้นทะเบียนใหม่ (New Register)</span>, <span className="text-blue-400">แก้ไขปรับปรุง (Revised)</span>, หรือขอ <span className="text-rose-400">ยกเลิกเอกสาร (Cancelled)</span>
              </div>
            </div>

            <div className="flex items-start gap-2">
              <span className="bg-slate-800 text-white font-mono w-5 h-5 rounded-full flex items-center justify-center font-bold text-[10px] shrink-0">3</span>
              <div>
                <strong>ผูกข้อมูลแผนก (Division Auto-Pull):</strong> ระบบจะดึงแผนกและชื่อหน่วยงานต้นสังกัด <span className="text-sky-300">"Division / Section"</span> ของท่านจากรหัสล็อกอินโดยอัตโนมัติ เพื่อกระจายส่งสลักชื่อในฝ่ายได้ถูกต้องแม่นยำ
              </div>
            </div>

            <div className="flex items-start gap-2">
              <span className="bg-slate-800 text-white font-mono w-5 h-5 rounded-full flex items-center justify-center font-bold text-[10px] shrink-0">4</span>
              <div>
                <strong>กำหนดคุณสมบัติเอกสารและอัปโหลด:</strong> เขียนความสอดคล้อง หมายเลขเอกสารควบคุม, ชื่อเอกสาร ISO, ระเบียบการแก้ไข, ยืนยันการส่ง และตรวจทานข้อมูล ก่อนส่งเรื่องต่อทีมตรวจสอบกลาง
              </div>
            </div>
          </div>
        </div>
      ),
      contentEng: (
        <div className="space-y-4">
          <p className="text-slate-300 leading-relaxed">
            In order to request Registering, Revising, or Cancelling any controlled standard documents:
          </p>
          <div className="space-y-2 text-slate-300 text-[11px]">
            <div className="flex items-start gap-2">
              <span className="bg-slate-800 text-white font-mono w-5 h-5 rounded-full flex items-center justify-center font-bold text-[10px] shrink-0">1</span>
              <div>
                <strong>Inception:</strong> Click the <span className="bg-slate-800 px-1.5 py-0.5 text-white rounded font-bold">+ Create DAR Form</span> button at the top header list.
              </div>
            </div>
            
            <div className="flex items-start gap-2">
              <span className="bg-slate-800 text-white font-mono w-5 h-5 rounded-full flex items-center justify-center font-bold text-[10px] shrink-0">2</span>
              <div>
                <strong>Task Objectives:</strong> Select the primary focus: <span className="text-emerald-400 font-bold">New Register</span>, <span className="text-blue-400 font-bold">Revised</span>, or <span className="text-rose-400 font-bold">Cancelled</span>.
              </div>
            </div>

            <div className="flex items-start gap-2">
              <span className="bg-slate-800 text-white font-mono w-5 h-5 rounded-full flex items-center justify-center font-bold text-[10px] shrink-0">3</span>
              <div>
                <strong>Division Pull-back:</strong> The app automates pulling your registered department column <span className="text-sky-300">"Division / Section"</span> based on active login records.
              </div>
            </div>

            <div className="flex items-start gap-2">
              <span className="bg-slate-800 text-white font-mono w-5 h-5 rounded-full flex items-center justify-center font-bold text-[10px] shrink-0">4</span>
              <div>
                <strong>Parameters & Submission:</strong> Outline the document code, title, and review checklist layout before hitting upload to pass it down the pipeline.
              </div>
            </div>
          </div>
        </div>
      )
    },
    {
      id: 3,
      titleTh: '4. การติดตามและคำอธิบายสถานะการอนุมัติ (Workflow Tracker)',
      titleEng: '4. Tracking Document Progress Steps & Statuses',
      icon: <Activity className="w-5 h-5 text-amber-500" />,
      contentTh: (
        <div className="space-y-4">
          <p className="text-slate-300 leading-relaxed">
            ท่านสามารถติดตามเอกสารที่ยื่นว่าอยู่ในขั้นตอนใด โดยดูที่แผนผังสีของสัญลักษณ์สถานะ (Badge Workflow Status):
          </p>
          
          <div className="space-y-2 border-l-2 border-slate-800 pl-4">
            <div className="text-[11px] leading-tight">
              <span className="inline-block bg-yellow-950/60 text-yellow-300 border border-yellow-800 px-2 py-0.5 rounded-full font-bold mr-2 text-[10px]">
                รอหัวหน้าแผนกอนุมัติ
              </span>
              <p className="inline text-slate-400">
                | เอกสารส่งออกจากผู้ร่างเรื่องเรียบร้อย ปลายทางอยู่ระหว่างรอหัวหน้างานคนตรวจอนุมัติขั้นแรก
              </p>
            </div>

            <div className="text-[11px] leading-tight">
              <span className="inline-block bg-violet-950/60 text-violet-300 border border-violet-800 px-2 py-0.5 rounded-full font-bold mr-2 text-[10px]">
                รอ DCC ตรวจสอบความถูกต้อง
              </span>
              <p className="inline text-slate-400">
                | เจ้าหน้าที่ควบคุมศูนย์ DCC ได้รับเรื่องกำลังตรวจสอบจุดตัด Checklist เอกสาร (Format, Document No.)
              </p>
            </div>

            <div className="text-[11px] leading-tight">
              <span className="inline-block bg-sky-950/60 text-sky-300 border border-sky-800 px-2 py-0.5 rounded-full font-bold mr-2 text-[10px]">
                รอ QMR อนุมัติขั้นสุดท้าย
              </span>
              <p className="inline text-slate-400">
                | เอกสารผ่านข้อดีซีซี ครบถ้วน รอตัวแทนนามจัดการ QMR เซ็นอนุมัติผ่านระบบดิจิทัลเพื่อปล่อยใช้งานจริง
              </p>
            </div>

            <div className="text-[11px] leading-tight">
              <span className="inline-block bg-emerald-950/60 text-emerald-300 border border-emerald-800 px-2 py-0.5 rounded-full font-bold mr-2 text-[10px]">
                เอกสารประกาศใช้สมบูรณ์
              </span>
              <p className="inline text-slate-400">
                | อนุมัติเสร็จสมบูรณ์ สามารถแจกจ่าย (Distributing) หรือเข้าสู่สิทธิ์การพิมพ์สำเนาควบคุมตามกำหนดแผนก
              </p>
            </div>

            <div className="text-[11px] leading-tight">
              <span className="inline-block bg-rose-950/60 text-rose-300 border border-rose-800 px-2 py-0.5 rounded-full font-bold mr-2 text-[10px]">
                ไม่อนุมัติ / ให้ส่งกลับแก้ไข
              </span>
              <p className="inline text-slate-400">
                | มีข้อมูลต้องการอัปเดต โดยผู้ตรวจทานจะแนบลายเซ็นคืนสิทธิ์และแทรกเหตุผลการตีกลับ พนักงานสามารถกดเข้าไปแก้ไขฟอร์มเดิมได้โดยไม่ต้องสร้างใหม่
              </p>
            </div>
          </div>
        </div>
      ),
      contentEng: (
        <div className="space-y-4">
          <p className="text-slate-300 leading-relaxed">
            Monitor and audit document queues using our real-time color badge indicator matrix:
          </p>
          
          <div className="space-y-2 border-l-2 border-slate-800 pl-4">
            <div className="text-[11px] leading-tight">
              <span className="inline-block bg-yellow-950/60 text-yellow-300 border border-yellow-800 px-2 py-0.5 rounded-full font-bold mr-2 text-[10px]">
                Pending Approver
              </span>
              <p className="inline text-slate-400">
                | Assigned department supervisor must sign verifying the purpose is business-justified.
              </p>
            </div>

            <div className="text-[11px] leading-tight">
              <span className="inline-block bg-violet-950/60 text-violet-300 border border-violet-800 px-2 py-0.5 rounded-full font-bold mr-2 text-[10px]">
                Pending DCC Audit
              </span>
              <p className="inline text-slate-400">
                | Document Control Clerks (DCC) verify administrative formatting, revision codes, and rules.
              </p>
            </div>

            <div className="text-[11px] leading-tight">
              <span className="inline-block bg-sky-950/60 text-sky-300 border border-sky-800 px-2 py-0.5 rounded-full font-bold mr-2 text-[10px]">
                Pending QMR Release
              </span>
              <p className="inline text-slate-400">
                | Quality Management Representative (QMR) reviews and applies final digital authorization.
              </p>
            </div>

            <div className="text-[11px] leading-tight">
              <span className="inline-block bg-emerald-950/60 text-emerald-300 border border-emerald-800 px-2 py-0.5 rounded-full font-bold mr-2 text-[10px]">
                Approved / Active
              </span>
              <p className="inline text-slate-400">
                | Released officially. Distribution lists are printed with automatic uncontrolled watermark rules.
              </p>
            </div>
          </div>
        </div>
      )
    }
  ];

  return (
    <div className="w-full max-w-2xl bg-slate-950/95 border border-slate-800 rounded-3xl p-6 shadow-2xl relative">
      <div className="flex items-center justify-between mb-4 pb-4 border-b border-slate-800">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-blue-900/30 flex items-center justify-center border border-blue-800 text-blue-400">
            <BookOpen className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm font-extrabold text-white">
              {lang === 'TH' ? 'คู่มือการใช้งานระบบพอร์ทัล' : 'SUMINO Portal User Manual'}
            </h3>
            <p className="text-[10px] text-slate-400">
              {lang === 'TH' ? 'วิธีการเข้าใช้งาน อัปโหลดลายเซ็นดิจิทัล ยื่นใบดำเนินการ และติดตามขั้นตอน' : 'Filing, signatures setup, logins, and workflow tracking guidelines'}
            </p>
          </div>
        </div>
        
        <button
          type="button"
          onClick={onBack}
          className="bg-slate-900 hover:bg-slate-800 text-slate-300 text-xs font-bold py-1.5 px-3 rounded-lg flex items-center gap-1 cursor-pointer transition-all border border-slate-800 select-none"
        >
          <ArrowLeft className="w-3 h-3" />
          <span>{lang === 'TH' ? 'กลับหน้าล็อกอิน' : 'Back to Login'}</span>
        </button>
      </div>

      {/* Segmented Step Buttons */}
      <div className="flex items-center gap-1 overflow-x-auto pb-2 mb-4 scrollbar-none">
        {steps.map((st) => (
          <button
            key={st.id}
            type="button"
            onClick={() => setActiveStep(st.id)}
            className={`px-3 py-2 rounded-xl text-[10.5px] font-semibold flex items-center gap-1.5 shrink-0 transition-all cursor-pointer ${
              activeStep === st.id 
                ? 'bg-blue-600 text-white shadow-lg shadow-blue-900/20' 
                : 'bg-slate-900 hover:bg-slate-800/80 text-slate-400 hover:text-slate-200'
            }`}
          >
            {st.icon}
            <span>{lang === 'TH' ? `หัวข้อที่ ${st.id + 1}` : `Topic ${st.id + 1}`}</span>
          </button>
        ))}
      </div>

      {/* Guide Content Display */}
      <motion.div
        key={activeStep}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.2 }}
        className="bg-slate-900/40 border border-slate-800/80 rounded-2xl p-5 min-h-[280px]"
      >
        <h4 className="text-white font-extrabold text-xs flex items-center gap-2 mb-3.5 border-b border-slate-800/50 pb-2 bg-gradient-to-r from-blue-500/10 to-transparent p-1.5 rounded-lg">
          {steps[activeStep].icon}
          <span>{lang === 'TH' ? steps[activeStep].titleTh : steps[activeStep].titleEng}</span>
        </h4>

        {lang === 'TH' ? steps[activeStep].contentTh : steps[activeStep].contentEng}
      </motion.div>

      {/* Next Step Shortcut Button */}
      <div className="mt-4 pt-4 border-t border-slate-900/50 flex justify-between items-center">
        <span className="text-[10px] text-slate-500 font-mono">
          ISO 9001:2015 Digital Control Support Hub 
        </span>
        {activeStep < steps.length - 1 ? (
          <button
            type="button"
            onClick={() => setActiveStep(prev => prev + 1)}
            className="text-xs text-blue-400 hover:text-blue-300 font-bold flex items-center gap-1 transition-colors cursor-pointer select-none"
          >
            <span>{lang === 'TH' ? 'อ่านหัวข้อถัดไป' : 'Next Topic'}</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        ) : (
          <button
            type="button"
            onClick={onBack}
            className="text-xs text-emerald-400 hover:text-emerald-300 font-bold flex items-center gap-1 transition-colors cursor-pointer select-none"
          >
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>{lang === 'TH' ? 'เข้าใจคู่มือแล้ว ไปล็อกอินเลย' : 'I Understood, let\'s Log in!'}</span>
          </button>
        )}
      </div>
    </div>
  );
}
