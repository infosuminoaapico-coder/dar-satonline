import React, { useRef, useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { 
  User as UserIcon, 
  Mail, 
  MapPin, 
  Briefcase, 
  Key, 
  CheckCircle2, 
  Signature, 
  X, 
  Edit3, 
  Camera,
  Layers,
  Sparkles,
  RefreshCw,
  Clock,
  Unlock,
  Building,
  Upload
} from 'lucide-react';
import { User } from '../types/dar';
import { recordAuditEvent, compressSignatureDataUrl } from '../services/firebaseService';
import { saveRememberedSignature } from '../utils/signatureStorage';
import { createUniqueId } from '../utils/uniqueId';

interface ProfileViewProps {
  currentUser: User;
  onUpdateUser: (updated: User) => void;
  lang: 'TH' | 'JP' | 'EN';
  translations: any;
}

export default function ProfileView({
  currentUser,
  onUpdateUser,
  lang,
  translations
}: ProfileViewProps) {
  const t = translations[lang];

  // States
  const [currentSignature, setCurrentSignature] = useState(currentUser.signatureUrl || '');
  const [isDrawing, setIsDrawing] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  // Digital drawing board coordinates
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const isDrawRef = useRef(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    setCurrentSignature(currentUser.signatureUrl || '');
  }, [currentUser.id, currentUser.signatureUrl]);

  // Canvas size and setup
  useEffect(() => {
    if (canvasRef.current) {
      const ctx = canvasRef.current.getContext('2d');
      if (ctx) {
        ctx.strokeStyle = '#2563eb'; // blue-600 color
        ctx.lineWidth = 2.5;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
      }
    }
  }, [isDrawing]);

  // Sign drawing events
  const startDrawing = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    e.preventDefault();
    if (!canvasRef.current) return;
    const ctx = canvasRef.current.getContext('2d');
    if (!ctx) return;

    isDrawRef.current = true;
    
    // Get correct coordinates relative to the canvas bounding rect
    const rect = canvasRef.current.getBoundingClientRect();
    let clientX = 0;
    let clientY = 0;

    if ('touches' in e) {
      clientX = e.touches[0].clientX;
      clientY = e.touches[0].clientY;
    } else {
      clientX = e.clientX;
      clientY = e.clientY;
    }

    ctx.beginPath();
    ctx.moveTo(clientX - rect.left, clientY - rect.top);
  };

  const draw = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    if (!isDrawRef.current || !canvasRef.current) return;
    e.preventDefault();
    const ctx = canvasRef.current.getContext('2d');
    if (!ctx) return;

    const rect = canvasRef.current.getBoundingClientRect();
    let clientX = 0;
    let clientY = 0;

    if ('touches' in e) {
      clientX = e.touches[0].clientX;
      clientY = e.touches[0].clientY;
    } else {
      clientX = e.clientX;
      clientY = e.clientY;
    }

    ctx.lineTo(clientX - rect.left, clientY - rect.top);
    ctx.stroke();
  };

  const stopDrawing = () => {
    isDrawRef.current = false;
  };

  const handleClearSignature = () => {
    if (canvasRef.current) {
      const ctx = canvasRef.current.getContext('2d');
      if (ctx) {
        ctx.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);
      }
    }
  };

  const handleSaveSignature = () => {
    if (!canvasRef.current) return;
    
    // Convert drawn canvas block to simple inline PNG data url
    const dataUrl = canvasRef.current.toDataURL('image/png');
    setCurrentSignature(dataUrl);
    saveRememberedSignature(currentUser, dataUrl);

    const updatedUser: User = {
      ...currentUser,
      signatureUrl: dataUrl
    };

    onUpdateUser(updatedUser);
    setIsDrawing(false);

    // Save success notification toast
    setStatusMessage(lang === 'TH' ? 'บันทึกลายมือชื่อดิจิทัลและเปิดใช้งานเพื่อควบคุมเอกสาร ISO เรียบร้อย!' : 'Digital signature updated and active.');
    setTimeout(() => {
      setStatusMessage(null);
    }, 4000);

    // Fire log
    const auditLog = {
      id: createUniqueId('log'),
      timestamp: new Date().toISOString(),
      userId: currentUser.id,
      username: currentUser.username,
      role: currentUser.role,
      action: 'Update Signature',
      details: `ทำการปรับปรุงลายเซ็นลงชื่อระบบอิเล็กทรอนิกส์ของพนักงาน ${currentUser.nameEng}`,
      ipAddress: '127.0.0.1'
    };
    
    recordAuditEvent(auditLog).catch(err => console.error(err));
  };

  const handleUploadSignature = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async (event) => {
      const rawDataUrl = event.target?.result as string;
      if (rawDataUrl) {
        const dataUrl = await compressSignatureDataUrl(rawDataUrl);
        setCurrentSignature(dataUrl);
        saveRememberedSignature(currentUser, dataUrl);

        const updatedUser: User = {
          ...currentUser,
          signatureUrl: dataUrl
        };

        onUpdateUser(updatedUser);
        setIsDrawing(false);

        // Save success notification toast
        setStatusMessage(lang === 'TH' ? 'อัปโหลดรูปลายนิ้วมือ/ลายมือชื่ออิเล็กทรอนิกส์สำเร็จ!' : 'Signature image uploaded and active successfully.');
        setTimeout(() => {
          setStatusMessage(null);
        }, 4000);

        // Fire audit log
        const auditLog = {
          id: createUniqueId('log'),
          timestamp: new Date().toISOString(),
          userId: currentUser.id,
          username: currentUser.username,
          role: currentUser.role,
          action: 'Upload Signature Image',
          details: `ทำการอัปโหลดรูปลายนิ้วมือ/ลายเซ็นลงทะเบียนพนักงาน ${currentUser.nameEng || currentUser.name}`,
          ipAddress: '127.0.0.1'
        };

        recordAuditEvent(auditLog).catch(err => console.error(err));
      }
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="space-y-6 text-xs animate-fade-in text-left">
      
      {/* Tab headings */}
      <div className="border-b border-slate-200 pb-5 select-none text-left">
        <h2 className="text-xl md:text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2">
          <UserIcon className="w-5 h-5 text-blue-900" />
          <span>{lang === 'TH' ? 'โปรไฟล์พนักงานและลายเซ็นดิจิทัล' : 'Employee Profile & Signatures'}</span>
        </h2>
        <p className="text-slate-500 text-xs font-semibold mt-1">
          {lang === 'TH' ? 'จัดการข้อมูลประวัติส่วนบุคคลและสลักสิทธิ์ลายมือชื่ออิเล็กทรอนิกส์ที่ใช้ในการอนุมัติเอกสาร DAR' : 'Workspace of user settings, company position specifications, and digital signature records.'}
        </p>
      </div>

      {statusMessage && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-2xl flex items-center gap-2 font-bold animate-bounce">
          <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
          <span>{statusMessage}</span>
        </div>
      )}

      {/* Main card */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Profile details column */}
        <div className="lg:col-span-2 bg-white border border-slate-200 rounded-3xl p-6 md:p-8 space-y-6 shadow-sm">
          
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5 pb-6 border-b border-slate-100">
            <div className="w-16 h-16 bg-slate-900 text-slate-100 rounded-2xl flex items-center justify-center text-xl font-black shadow-lg shadow-slate-900/10 shrink-0">
              {currentUser.username.substring(0, 3)}
            </div>
            
            <div className="text-left space-y-1">
              <span className="inline-block px-2 py-0.5 rounded bg-blue-50 text-blue-700 text-[10px] font-black uppercase tracking-wider">
                {currentUser.role} ID: {currentUser.username}
              </span>
              <h3 className="text-lg md:text-xl font-extrabold text-[#0f172a] tracking-tight leading-normal">
                {lang === 'TH' ? (currentUser.nameTh || currentUser.name) : (currentUser.nameEng || currentUser.name)}
              </h3>
              <p className="text-slate-400 font-mono text-[10px]">
                {currentUser.email}
              </p>
            </div>
          </div>

          {/* Details information specs definitions */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            
            <div className="space-y-1.5 p-3.5 bg-slate-50 border border-slate-100 rounded-2xl text-left select-none">
              <div className="text-slate-400 font-bold uppercase text-[9px] tracking-wider flex items-center gap-1">
                <Building className="w-3.5 h-3.5 text-slate-400" />
                <span>{lang === 'TH' ? 'ฝ่ายงาน (Division)' : 'Corporation Division'}</span>
              </div>
              <div className="font-extrabold text-[#1e293b] text-xs">
                {currentUser.division || 'QMS Division Operations'}
              </div>
            </div>

            <div className="space-y-1.5 p-3.5 bg-slate-50 border border-slate-100 rounded-2xl text-left select-none">
              <div className="text-slate-400 font-bold uppercase text-[9px] tracking-wider flex items-center gap-1">
                <Briefcase className="w-3.5 h-3.5 text-slate-400" />
                <span>{lang === 'TH' ? 'แผนกฝ่าย (Department)' : 'Associated Department'}</span>
              </div>
              <div className="font-extrabold text-[#1e293b] text-xs">
                {currentUser.department}
              </div>
            </div>

            <div className="space-y-1.5 p-3.5 bg-slate-50 border border-slate-100 rounded-2xl text-left select-none">
              <div className="text-slate-400 font-bold uppercase text-[9px] tracking-wider flex items-center gap-1">
                <Camera className="w-3.5 h-3.5 text-slate-400" />
                <span>{lang === 'TH' ? 'ตำแหน่งพนักงาน (Position)' : 'Official Position'}</span>
              </div>
              <div className="font-extrabold text-[#1e293b] text-xs">
                {currentUser.position || 'Corporate QMS Specialist'}
              </div>
            </div>

            <div className="space-y-1.5 p-3.5 bg-slate-50 border border-slate-100 rounded-2xl text-left select-none">
              <div className="text-slate-400 font-bold uppercase text-[9px] tracking-wider flex items-center gap-1">
                <Layers className="w-3.5 h-3.5 text-slate-400" />
                <span>{lang === 'TH' ? 'ขอบเขตบทบาทภารกิจ (Access Privilege)' : 'Role Authorization Level'}</span>
              </div>
              <div className="font-extrabold text-blue-700 text-xs">
                {currentUser.role} (Role level 1-{currentUser.role === 'Admin' ? '5 (Full)' : currentUser.role === 'QMR' ? '4' : currentUser.role === 'DCC' ? '3' : currentUser.role === 'Approver' ? '2' : '1'})
              </div>
            </div>

          </div>

        </div>

        {/* Digital Signature card section */}
        <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm flex flex-col justify-between space-y-4">
          
          <div className="text-left space-y-1 select-none">
            <h4 className="font-extrabold text-slate-900 text-sm flex items-center gap-1.5">
              <Signature className="w-4 h-4 text-blue-600" />
              <span>{lang === 'TH' ? 'ลายเซ็นระบบควบคุม' : 'Authorized Signature'}</span>
            </h4>
            <p className="text-[10px] text-slate-400 font-medium leading-relaxed">
              {lang === 'TH' ? 'ลายเซ็นอิเล็กทรอนิกส์จะสะท้อนลงในแบบฟอร์มตรวจสอบ DCC / อนุมัติ QMR ทันที' : 'Your digital seal is used on audit-proof document trails.'}
            </p>
          </div>

          <div className="bg-slate-50 border-2 border-dashed border-slate-200 rounded-2xl py-6 flex items-center justify-center min-h-[140px] relative overflow-hidden select-none">
            {currentSignature ? (
              <img 
                src={currentSignature} 
                alt="Digital Signature seal" 
                className="max-h-24 max-w-full object-contain filter drop-shadow" 
                referrerPolicy="no-referrer"
              />
            ) : (
              <div className="text-center text-slate-400 font-medium space-y-2">
                <Signature className="w-8 h-8 text-slate-300 mx-auto" />
                <div>{lang === 'TH' ? 'ยังไม่ได้ระบุลายเซ็นพนักงาน' : 'No Signature Saved'}</div>
              </div>
            )}
          </div>

          {isDrawing ? (
            /* ACTIVE DRAWING BOARD OVERLAY DIALOG */
            <div className="space-y-3">
              <div className="border border-slate-300 rounded-2xl bg-white overflow-hidden shadow-inner">
                <div className="bg-slate-100 px-3 py-1.5 flex justify-between items-center text-[10px] text-slate-500 font-bold tracking-wide select-none">
                  <span>Draw with pointer / Finger touch</span>
                  <button onClick={() => setIsDrawing(false)} className="text-slate-400 hover:text-rose-500">
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
                
                {/* Real-time sign drawing canvas */}
                <canvas
                  id="drawing_profile_canvas"
                  ref={canvasRef}
                  width={280}
                  height={130}
                  className="w-full h-[130px] bg-sky-50/20 cursor-crosshair touch-none"
                  onMouseDown={startDrawing}
                  onMouseMove={draw}
                  onMouseUp={stopDrawing}
                  onMouseLeave={stopDrawing}
                  onTouchStart={startDrawing}
                  onTouchMove={draw}
                  onTouchEnd={stopDrawing}
                />
              </div>

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={handleClearSignature}
                  className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold py-1.5 px-3 rounded-xl transition-all cursor-pointer"
                >
                  {lang === 'TH' ? 'ล้างจุดวาด' : 'Clear Board'}
                </button>
                <button
                  type="button"
                  onClick={handleSaveSignature}
                  className="flex-1 bg-blue-600 hover:bg-blue-500 text-white font-bold py-1.5 px-3 rounded-xl transition-all cursor-pointer"
                >
                  {lang === 'TH' ? 'นำไปใช้' : 'Save & Update'}
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-2">
              <button
                type="button"
                onClick={() => setIsDrawing(true)}
                className="w-full bg-slate-900 hover:bg-slate-800 text-white font-bold py-2 px-4 rounded-xl flex items-center justify-center gap-1.5 transition-all cursor-pointer"
              >
                <Edit3 className="w-3.5 h-3.5 text-emerald-400" />
                <span>{currentSignature ? (lang === 'TH' ? 'วาดลายมือชื่อใหม่' : 'Redraw Signature') : (lang === 'TH' ? 'เริ่มวาดลายมือชื่อ' : 'Draw Digital Sign')}</span>
              </button>

              <div className="relative">
                <input 
                  type="file"
                  ref={fileInputRef}
                  onChange={handleUploadSignature}
                  accept="image/*"
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="w-full bg-white hover:bg-slate-50 text-slate-700 border border-slate-300 font-bold py-2 px-4 rounded-xl flex items-center justify-center gap-1.5 transition-all cursor-pointer shadow-sm"
                >
                  <Upload className="w-3.5 h-3.5 text-blue-600" />
                  <span>{lang === 'TH' ? 'อัปโหลดรูปลายเซ็น' : 'Upload Signature Image'}</span>
                </button>
              </div>
            </div>
          )}

        </div>

      </div>

    </div>
  );
}
