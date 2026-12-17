import React, { useState } from 'react';
import { motion } from 'motion/react';
import { 
  Users, 
  ShieldAlert, 
  Mail, 
  Building, 
  UserCheck, 
  Signature, 
  Layers, 
  Edit, 
  Save, 
  CheckCircle,
  Plus
} from 'lucide-react';
import { User, UserRole } from '../types/dar';
import SignaturePad from './SignaturePad';

interface UserManagementViewProps {
  allUsers: User[];
  onUpdateUser: (updatedUser: User) => void;
  lang: 'TH' | 'JP' | 'EN';
  translations: any;
  currentUser: User;
}

export default function UserManagementView({
  allUsers,
  onUpdateUser,
  lang,
  translations,
  currentUser
}: UserManagementViewProps) {
  const t = translations[lang];
  const [editingUserId, setEditingUserId] = useState<string | null>(null);
  const [editName, setEditName] = useState('');
  const [editRole, setEditRole] = useState<UserRole>('User');
  const [editDept, setEditDept] = useState('');
  const [editMail, setEditMail] = useState('');
  const [showSignaturePadForId, setShowSignaturePadForId] = useState<string | null>(null);

  const startEdit = (user: User) => {
    if (currentUser.role !== 'Admin') {
      alert(lang === 'TH' ? 'ขออภัย เฉพาะบทบาทผู้ดูแลระบบฝ่ายไอที (Admin) เท่านั้นที่ขยับจำแนกสิทธิ์พนักงานได้' : 'Permission Denied. Only IT Admin can change permissions.');
      return;
    }
    setEditingUserId(user.id);
    setEditName(user.name);
    setEditRole(user.role);
    setEditDept(user.department);
    setEditMail(user.email);
  };

  const handleSave = () => {
    if (!editingUserId) return;
    const existing = allUsers.find(u => u.id === editingUserId);
    if (!existing) return;

    const updated: User = {
      ...existing,
      name: editName,
      role: editRole,
      department: editDept,
      email: editMail
    };

    onUpdateUser(updated);

    // Append audit log
    const auditLog = {
      id: 'log_' + Date.now(),
      timestamp: new Date().toISOString(),
      userId: currentUser.id,
      username: currentUser.username,
      role: currentUser.role,
      action: 'Modify User Credentials',
      details: `แก้ไขสิทธิ์ชื่อผู้ใช้ @${existing.username} เปลี่ยนชื่อเป็น ${editName} บทบาทใหม่: ${editRole}`,
      ipAddress: '127.0.0.1'
    };

    fetch('/api/audits', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(auditLog)
    }).catch(err => console.error(err));

    setEditingUserId(null);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center pb-4 border-b border-slate-100">
        <div>
          <h2 className="text-xl font-bold text-slate-800 tracking-tight flex items-center gap-2">
            <Users className="w-5 h-5 text-indigo-500" />
            {t.userManagement}
          </h2>
          <p className="text-xs text-slate-500">
            {lang === 'TH' ? 'บัญชีพนักงานและจัดการระดับสิทธิ์การลงนาม (Role-Based Access Control)' : 'Audit credential indices & signature profiles'}
          </p>
        </div>
      </div>

      {/* Warnings bar */}
      <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl flex items-center gap-2.5 text-xs text-slate-600">
        <ShieldAlert className="w-4 h-4 text-slate-500 shrink-0" />
        <p>
          {lang === 'TH' 
            ? 'ในการจำลองการทำงานจริง: ท่านสามารถเปลี่ยนพนักงานที่เข้าสู่ระบบได้ที่การตั้งค่าเมนูล่างซ้าย เพื่อทดลอง Workflow จาก Requester ไปจนถึง DCC ตรวจ และลงนาม QMR เป็นอันเสร็จสิ้น 100%' 
            : 'To test workflow paths: easily swap the active user persona in the bottom-left sidebar of the screen.'}
        </p>
      </div>

      {/* Users list grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {allUsers.map((user) => {
          const isEditing = editingUserId === user.id;
          const currentName = lang === 'TH' ? user.name : lang === 'JP' ? user.nameJp : user.username;

          return (
            <div 
              key={user.id} 
              className="bg-white border border-slate-200 p-5 rounded-2xl shadow-sm space-y-4 flex flex-col justify-between hover:border-slate-300 transition-colors"
            >
              {isEditing ? (
                // Editing layout inputs
                <div className="space-y-3">
                  <div className="flex justify-between items-center bg-slate-100/60 p-2 rounded-lg">
                    <span className="text-xs font-bold font-mono">@{user.username} (Editing mode)</span>
                    <button 
                      onClick={() => setEditingUserId(null)}
                      className="text-xs text-slate-500 hover:text-slate-800 font-bold"
                    >
                      Cancel
                    </button>
                  </div>
                  
                  <div className="space-y-2 text-xs">
                    <div className="flex flex-col gap-1">
                      <label className="font-bold text-slate-700">Display Name TH:</label>
                      <input 
                        type="text" 
                        value={editName}
                        onChange={(e) => setEditName(e.target.value)}
                        className="border border-slate-300 rounded px-2.5 py-1.5 focus:outline-none" 
                      />
                    </div>

                    <div className="flex flex-col gap-1">
                      <label className="font-bold text-slate-700">Enterprise Role (Clearance Level):</label>
                      <select
                        value={editRole}
                        onChange={(e) => setEditRole(e.target.value as UserRole)}
                        className="border border-slate-300 rounded px-2.5 py-1.5 focus:outline-none bg-white font-medium"
                      >
                        <option value="User">User (ผู้ยื่นเอกสาร)</option>
                        <option value="Approver">Approver (หัวหน้าสายปฏิบัติการ)</option>
                        <option value="DCC">DCC (ฝ่ายคุมระบบเอกสาร)</option>
                        <option value="QMR">QMR (ผู้แทนฝ่ายบริหารสูงสุด)</option>
                        <option value="Admin">Admin (แอดมินฝ่ายไอที)</option>
                      </select>
                    </div>

                    <div className="flex flex-col gap-1">
                      <label className="font-bold text-slate-700">Department Segment:</label>
                      <input 
                        type="text" 
                        value={editDept}
                        onChange={(e) => setEditDept(e.target.value)}
                        className="border border-slate-300 rounded px-2.5 py-1.5 focus:outline-none" 
                      />
                    </div>

                    <div className="flex flex-col gap-1">
                      <label className="font-bold text-slate-700">Email Address:</label>
                      <input 
                        type="email" 
                        value={editMail}
                        onChange={(e) => setEditMail(e.target.value)}
                        className="border border-slate-300 rounded px-2.5 py-1.5 focus:outline-none" 
                      />
                    </div>
                  </div>

                  <button
                    onClick={handleSave}
                    className="w-full py-2 bg-slate-900 border hover:bg-slate-800 text-white rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <Save className="w-4 h-4" />
                    <span>Save User Changes</span>
                  </button>
                </div>
              ) : (
                // View layout cards details
                <div className="space-y-3.5">
                  <div className="flex justify-between items-start">
                    <div className="space-y-1">
                      <span className="text-[10px] font-mono font-bold bg-slate-100 text-slate-500 px-1.5 py-0.5 rounded">
                        @{user.username}
                      </span>
                      <h3 className="font-extrabold text-slate-900 text-base">{currentName}</h3>
                    </div>

                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold border ${
                      user.role === 'Admin' ? 'bg-amber-50 text-amber-700 border-amber-200' :
                      user.role === 'QMR' ? 'bg-rose-50 text-rose-700 border-rose-200' :
                      user.role === 'DCC' ? 'bg-green-50 text-green-700 border-green-200' :
                      'bg-blue-50 text-blue-700 border-blue-200'
                    }`}>
                      {user.role === 'Admin' ? t.roleAdmin :
                       user.role === 'QMR' ? t.roleQmr :
                       user.role === 'DCC' ? t.roleDcc :
                       user.role === 'Approver' ? t.roleApprover : t.roleUser}
                    </span>
                  </div>

                  {/* Metadata fields */}
                  <div className="space-y-2.5 text-xs text-slate-600 border-t border-slate-100 pt-3">
                    <div className="flex items-center gap-2">
                      <Mail className="w-4 h-4 text-slate-400" />
                      <span>{user.email}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Building className="w-4 h-4 text-slate-400" />
                      <span>{user.department}</span>
                    </div>
                  </div>

                  {/* Signature display section */}
                  <div className="border-t border-slate-100 pt-3 flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5 text-xs text-slate-500">
                      <Signature className="w-4 h-4 text-slate-400 font-mono" />
                      <span>{lang === 'TH' ? 'ลายมือเขียน:' : 'Sign Template:'}</span>
                    </div>

                    {user.signatureUrl ? (
                      <div className="border border-slate-100 p-1 bg-slate-50 rounded">
                        <img 
                          src={user.signatureUrl} 
                          alt="Staff Electronic Signature" 
                          className="h-7 object-contain bg-white" 
                        />
                      </div>
                    ) : (
                      <span className="text-[10px] text-rose-500 italic font-mono">{t.noSignature}</span>
                    )}
                  </div>
                </div>
              )}

              {/* Modify Actions bar */}
              {!isEditing && (
                <div className="flex gap-2 border-t border-slate-100 pt-3.5 mt-2">
                  <button
                    onClick={() => startEdit(user)}
                    className="flex-1 py-1 px-3 border border-slate-200 hover:border-slate-300 hover:bg-slate-50 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 text-slate-700 cursor-pointer"
                  >
                    <Edit className="w-3.5 h-3.5" />
                    <span>{lang === 'TH' ? 'แก้ไขประวัติ' : 'Edit Credentials'}</span>
                  </button>

                  <button
                    onClick={() => setShowSignaturePadForId(showSignaturePadForId === user.id ? null : user.id)}
                    className="flex-1 py-1 px-3 bg-slate-900 border hover:bg-slate-800 text-white rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Signature className="w-3.5 h-3.5 text-slate-350" />
                    <span>{lang === 'TH' ? 'ลงนามเก็บใน DB' : 'Update Sign'}</span>
                  </button>
                </div>
              )}

              {/* Signature overlay update for this specific user */}
              {showSignaturePadForId === user.id && (
                <div className="pt-2.5 border-t border-slate-100 p-2 bg-slate-50 rounded-xl space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-[10px] font-black text-indigo-900">{lang === 'TH' ? 'ตั้งค่าลายมือชื่อมาตรฐาน:' : 'Set standard signature:'}</span>
                    <button 
                      onClick={() => setShowSignaturePadForId(null)}
                      className="text-[10px] text-slate-400 hover:text-slate-600 font-bold"
                    >
                      [ปิด ×]
                    </button>
                  </div>

                  {/* Method 1: Uploading picture */}
                  <div className="p-2.5 bg-white border border-slate-200 rounded-lg space-y-1.5 shadow-sm">
                    <div className="text-[10px] text-indigo-950 font-bold flex items-center gap-1">
                      <Plus className="w-3.5 h-3.5 text-indigo-600" />
                      <span>{lang === 'TH' ? 'วิธีที่ 1: อัปโหลดรูปภาพลายเซ็น (PNG/JPG)' : 'Method 1: Upload Signature Image (PNG/JPG)'}</span>
                    </div>
                    <label 
                      htmlFor={`signature-upload-${user.id}`}
                      className="flex items-center justify-center gap-2 border border-dashed border-slate-300 hover:bg-slate-50/50 p-2.5 rounded-lg cursor-pointer transition-colors"
                    >
                      <span className="text-[11px] text-slate-600 font-extrabold text-center">
                        {lang === 'TH' ? 'เลือกไฟล์รูปภาพลายเซ็น' : 'Choose Signature Image file'}
                      </span>
                      <input 
                        type="file" 
                        id={`signature-upload-${user.id}`} 
                        accept="image/*" 
                        className="hidden" 
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (!file) return;
                          const reader = new FileReader();
                          reader.onload = (event) => {
                            const dataUrl = event.target?.result as string;
                            if (dataUrl) {
                              onUpdateUser({
                                ...user,
                                signatureUrl: dataUrl
                              });
                              setShowSignaturePadForId(null);
                              
                              // Append audit log
                              fetch('/api/audits', {
                                method: 'POST',
                                headers: { 'Content-Type': 'application/json' },
                                body: JSON.stringify({
                                  id: 'log_' + Date.now(),
                                  timestamp: new Date().toISOString(),
                                  userId: currentUser.id,
                                  username: currentUser.username,
                                  role: currentUser.role,
                                  action: 'Upload Signature Image',
                                  details: `อัปโหลดลายภาพเซ็นมาตรฐานของบัญชี @${user.username}`,
                                  ipAddress: '127.0.0.1'
                                })
                              }).catch(err => console.error(err));
                            }
                          };
                          reader.readAsDataURL(file);
                        }}
                      />
                    </label>
                  </div>

                  {/* Method 2: Drawing Pad */}
                  <div className="p-2.5 bg-white border border-slate-200 rounded-lg space-y-1.5 shadow-sm">
                    <div className="text-[10px] text-indigo-950 font-bold flex items-center gap-1">
                      <Signature className="w-3.5 h-3.5 text-indigo-600 font-mono" />
                      <span>{lang === 'TH' ? 'วิธีที่ 2: วาดลงนามบนหน้าชิ้นงาน' : 'Method 2: Draw Signature on screen'}</span>
                    </div>
                    <SignaturePad 
                      translations={translations}
                      lang={lang}
                      onSave={(img) => {
                        onUpdateUser({
                          ...user,
                          signatureUrl: img
                        });
                        setShowSignaturePadForId(null);
                        
                        // Append audit log
                        fetch('/api/audits', {
                          method: 'POST',
                          headers: { 'Content-Type': 'application/json' },
                          body: JSON.stringify({
                            id: 'log_' + Date.now(),
                            timestamp: new Date().toISOString(),
                            userId: currentUser.id,
                            username: currentUser.username,
                            role: currentUser.role,
                            action: 'Register Signature data',
                            details: `อัปเดตลายมือชื่อดิจิทัลเก็บเข้าสู่ฐานนิเวศบัญชี @${user.username}`,
                            ipAddress: '127.0.0.1'
                          })
                        }).catch(err => console.error(err));
                      }}
                    />
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
