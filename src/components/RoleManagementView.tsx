import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Shield, Key, Eye, CheckCircle2, Sliders, ToggleLeft, ToggleRight, Sparkles, HelpCircle } from 'lucide-react';
import { User, UserRole } from '../types/dar';

interface RoleManagementProps {
  lang: 'TH' | 'JP' | 'EN';
  translations: any;
  currentUser: User;
}

interface PermissionMap {
  [key: string]: {
    [role in UserRole]: boolean;
  };
}

export default function RoleManagementView({
  lang,
  translations,
  currentUser
}: RoleManagementProps) {
  const t = translations[lang];

  // Definition of standard system capability nodes
  const ROLE_CAPABILITIES: { key: string; nameTh: string; nameEn: string; desc: string }[] = [
    { key: 'login', nameTh: 'เข้าสู่ระบบทำงานได้', nameEn: 'Can Login to System', desc: 'สิทธิ์ในการพิสูจน์ตัวตนผ่านเลขพนักงาน' },
    { key: 'create_dar', nameTh: 'สร้างคำขอขอดำเนินการเอกสาร (Create DAR)', nameEn: 'Create DAR requests', desc: 'กรอกแบบฟอร์ม ส่งร่างอัพโหลดเอกสาร' },
    { key: 'cancel_draft', nameTh: 'ยกเลิกคำขอก่อนฝ่ายหัวหน้าอนุมัติ', nameEn: 'Cancel request before approval', desc: 'ถอนสิทธิ์คำร้องเมื่อตรวจพบข้อผิดพลาด' },
    { key: 'dept_review', nameTh: 'ตรวจสอบและพิจารณาคำขอแผนกตนเอง', nameEn: 'Review & sign off dept requests', desc: 'หัวหน้าแผนกเซ็นชื่อ Approved / Reject พร้อมบันทึกข้อคิดเห็น' },
    { key: 'dcc_full', nameTh: 'เข้าถึงทุกคำร้อง / ตรวจสอบเลขและแก้ไข Metadata', nameEn: 'Full access to verify & edit Metadata', desc: 'เจ้าหน้าที่ DCC ตรวจสอบความถูกต้องและแจกจ่าย' },
    { key: 'qmr_final', nameTh: 'อนุมัติขั้นสุดท้าย (QMR Final Release)', nameEn: 'QMR Final Approved releases', desc: 'ลงชื่ออนุมัติบังคับใช้ระบบระดับองค์กร' },
    { key: 'user_management', nameTh: 'จัดการโปรไฟล์พนักงานและรีเซ็ตรหัสผ่าน', nameEn: 'Manage employee users & reset passwords', desc: 'สำหรับผู้เชี่ยวชาญไอที แอดมินจัดการระบบ' },
    { key: 'role_config', nameTh: 'ตั้งค่าสิทธิ์และความปลอดภัย ISO ระบบ', nameEn: 'Manage Role Security matrix config', desc: 'ควบคุมแมปปิ้งคาร์ดบทบาท QMS' },
    { key: 'view_audits', nameTh: 'เข้าถึงประวัติ Audit Logs ทุกหน้าบันทึก', nameEn: 'Access Audit Train logging logs', desc: 'ตรวจสอบการเปลี่ยนแปลงทุกช่วงอย่างเป็นทางการ' },
  ];

  // Hardcoded compliance rule permissions map
  const [permissionState, setPermissionState] = useState<PermissionMap>({
    login: { User: true, Approver: true, DCC: true, QMR: true, Admin: true },
    create_dar: { User: true, Approver: true, DCC: true, QMR: true, Admin: true },
    cancel_draft: { User: true, Approver: true, DCC: true, QMR: true, Admin: true },
    dept_review: { User: false, Approver: true, DCC: false, QMR: false, Admin: true },
    dcc_full: { User: false, Approver: false, DCC: true, QMR: false, Admin: true },
    qmr_final: { User: false, Approver: false, DCC: false, QMR: true, Admin: true },
    user_management: { User: false, Approver: false, DCC: false, QMR: false, Admin: true },
    role_config: { User: false, Approver: false, DCC: false, QMR: false, Admin: true },
    view_audits: { User: false, Approver: false, DCC: true, QMR: true, Admin: true },
  });

  const handleToggle = (capabilityKey: string, role: UserRole) => {
    // Only Admin can operate
    if (currentUser.role !== 'Admin') return;

    setPermissionState(prev => {
      const currentVal = prev[capabilityKey][role];
      return {
        ...prev,
        [capabilityKey]: {
          ...prev[capabilityKey],
          [role]: !currentVal
        }
      };
    });
  };

  const roles: UserRole[] = ['User', 'Approver', 'DCC', 'QMR', 'Admin'];

  return (
    <div className="space-y-6 animate-fade-in text-xs">
      
      {/* Title block */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 border-b border-slate-200 pb-5 select-none text-left">
        <div className="text-left">
          <h2 className="text-xl md:text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2">
            <Sliders className="w-5 h-5 text-blue-900" />
            <span>{lang === 'TH' ? 'ระบบจัดการสิทธิ์และกฎความปลอดภัยบทบาท' : 'Role Security & Access Management'}</span>
          </h2>
          <p className="text-slate-500 text-xs font-semibold mt-1">
            {lang === 'TH' ? 'กำหนดสิทธิ์การตรวจสอบ นำเข้า บังคับใช้เอกสาร อ้างอิงระบบ ISO/TS 16949 (Sumino-Aapico QMS)' : 'Control access matrices for User, Approver, DCC, QMR, and administrator roles.'}
          </p>
        </div>
        
        <div className="flex items-center gap-1.5 bg-blue-50 border border-blue-100 px-3 py-1.5 rounded-xl text-blue-800 font-bold shadow-sm">
          <Shield className="w-4 h-4 text-blue-600 animate-pulse" />
          <span>RBAC Mode: Active</span>
        </div>
      </div>

      {/* Warning notes if not Admin */}
      {currentUser.role !== 'Admin' && (
        <div className="p-4 bg-amber-50 border border-amber-200 rounded-2xl text-amber-800 leading-relaxed font-semibold">
          👀 <strong>{lang === 'TH' ? 'มุมมองเปิดให้อ่านเท่านั้น (Read-Only Mode):' : 'Read-Only Mode active:'}</strong>{' '}
          {lang === 'TH' 
            ? 'คุณล็อกอินด้วยสิทธิ์ ' + currentUser.role + ' เฉพาะแอดมินระบบไอที (adminsuminoaapico) เท่านั้นที่สามารถแก้ไขสลับค่าฟังก์ชันสิทธิ์นี้เป็นทางการได้' 
            : 'Your active persona is ' + currentUser.role + '. Only DCC Administrators have capability privileges to toggle role matrix settings.'
          }
        </div>
      )}

      {/* Bento Grid Matrix table */}
      <div className="bg-white border border-slate-200 rounded-3xl overflow-hidden shadow-sm">
        <div className="p-6 border-b border-slate-100 bg-slate-50/50 flex justify-between items-center flex-wrap gap-2 select-none text-left">
          <div className="text-left">
            <h3 className="font-extrabold text-[#0f172a] text-sm flex items-center gap-1.5">
              <Key className="w-4 h-4 text-slate-500" />
              <span>{lang === 'TH' ? 'เมตริกส์แมปปิ้งสิทธิ์พนักงาน (SUMINO Document System Permissions Map)' : 'Security Matrix Check'}</span>
            </h3>
            <p className="text-[11px] text-slate-400 font-medium mt-0.5">
              {lang === 'TH' ? 'คลิกสวิตช์เพื่ออนุญาต/ปฏิเสธสิทธิ์ (เฉพาะแอดมิน)' : 'Click checkboxes to alter status parameters (Admin allowed).'}
            </p>
          </div>
          <span className="text-[10px] bg-indigo-50 text-indigo-700 px-2.5 py-1 rounded-full font-bold">
            Audit Level 3 Sec.
          </span>
        </div>

        <div className="overflow-x-auto text-left">
          <table className="w-full border-collapse">
            <thead>
              <tr className="bg-slate-100 border-b border-slate-200">
                <th className="py-3 px-6 text-slate-700 font-black text-xs min-w-[280px]">
                  {lang === 'TH' ? 'ขอบเขตขีดความสามารถการปฏิบัติงาน (Functional Capability)' : 'Access Capability Block'}
                </th>
                {roles.map((r) => (
                  <th key={r} className="py-3 px-4 text-center text-slate-700 font-black text-xs select-none">
                    <span className={`inline-block px-2.5 py-1 rounded-full text-[10px] ${
                      r === 'Admin' ? 'bg-amber-100 text-amber-800' :
                      r === 'QMR' ? 'bg-rose-100 text-rose-800' :
                      r === 'DCC' ? 'bg-emerald-100 text-emerald-800' :
                      r === 'Approver' ? 'bg-indigo-100 text-indigo-800' :
                      'bg-slate-200 text-slate-700'
                    }`}>
                      {r}
                    </span>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {ROLE_CAPABILITIES.map((cap) => (
                <tr key={cap.key} className="hover:bg-slate-50/40 transition-colors">
                  <td className="py-4 px-6 text-left">
                    <div className="font-extrabold text-slate-900 leading-tight">
                      {lang === 'TH' ? cap.nameTh : cap.nameEn}
                    </div>
                    <div className="text-[10px] text-slate-400 mt-1 font-medium leading-relaxed">
                      {cap.desc}
                    </div>
                  </td>
                  
                  {roles.map((role) => {
                    const isVal = permissionState[cap.key]?.[role] || false;
                    const canEdit = currentUser.role === 'Admin';
                    return (
                      <td key={role} className="py-4 px-4 text-center">
                        <button
                          type="button"
                          disabled={!canEdit}
                          onClick={() => handleToggle(cap.key, role)}
                          className={`inline-flex items-center justify-center p-1 rounded-full text-xs transition-transform ${
                            canEdit ? 'hover:scale-110 cursor-pointer' : 'opacity-80'
                          }`}
                        >
                          {isVal ? (
                            <ToggleRight className="w-8 h-8 text-blue-600" />
                          ) : (
                            <ToggleLeft className="w-8 h-8 text-justify text-slate-300" />
                          )}
                        </button>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
}
