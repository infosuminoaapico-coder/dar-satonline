import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Landmark, 
  ShieldAlert, 
  KeyRound, 
  Eye, 
  EyeOff, 
  UserCheck, 
  CheckCircle2, 
  Lock, 
  HelpCircle,
  Clock, 
  History, 
  User as UserIcon,
  RefreshCw,
  Globe,
  Fingerprint,
  BookOpen
} from 'lucide-react';
import { User, AuditTrail } from '../types/dar';
import UserManualView from './UserManualView';

interface LoginViewProps {
  allUsers: User[];
  onLoginSuccess: (user: User) => void;
  lang: 'TH' | 'JP';
  setLang: (lang: 'TH' | 'JP') => void;
  translations: any;
}

export default function LoginView({
  allUsers,
  onLoginSuccess,
  lang,
  setLang,
  translations
}: LoginViewProps) {
  const t = translations[lang];

  // States
  const [step, setStep] = useState<'login' | 'change_password' | 'forgot_password'>('login');
  const [showManual, setShowManual] = useState(false);
  const [username, setUsername] = useState(() => {
    return localStorage.getItem('sumino_rememberED_username') || '';
  });
  const [password, setPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(() => {
    return localStorage.getItem('sumino_remember_me') === 'true';
  });
  
  // Forgot Password States
  const [forgotEmpNo, setForgotEmpNo] = useState('');
  const [forgotEmail, setForgotEmail] = useState('');
  const [forgotSuccessMsg, setForgotSuccessMsg] = useState<string | null>(null);

  // Error & Log States
  const [error, setError] = useState<string | null>(null);
  const [tempUser, setTempUser] = useState<User | null>(null);
  const [recentLoginLogs, setRecentLoginLogs] = useState<AuditTrail[]>([]);
  const [isLoadingLogs, setIsLoadingLogs] = useState(false);

  // Password Checklist Indicator
  const meetsLength = newPassword.length >= 8;
  const meetsUpper = /[A-Z]/.test(newPassword);
  const meetsNumber = /[0-9]/.test(newPassword);
  const meetsSpecial = /[!@#$%^&*(),.?":{}|<>]/.test(newPassword);

  // Fetch recent login audits for the "Login Log" requirement
  const fetchLoginLogs = () => {
    setIsLoadingLogs(true);
    fetch('/api/audits')
      .then(res => res.ok ? res.json() : [])
      .then((data: AuditTrail[]) => {
        // Filter specifically for logon, password reset, or session actions
        const filtered = data.filter(log => 
          log.action.toLowerCase().includes('login') || 
          log.action.toLowerCase().includes('password') ||
          log.action.toLowerCase().includes('sign') ||
          log.action.toLowerCase().includes('session')
        ).slice(0, 5); // display top 5
        setRecentLoginLogs(filtered);
      })
      .catch(err => console.error('Error fetching login audits:', err))
      .finally(() => setIsLoadingLogs(false));
  };

  useEffect(() => {
    fetchLoginLogs();
  }, []);

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const normalUsername = username.trim().toUpperCase(); // employee numbers are uppercase
    
    // Find candidate matching either id or username case-insensitive
    const foundUser = allUsers.find(
      u => u.username.toUpperCase() === normalUsername || u.id.toUpperCase() === normalUsername
    );

    if (!foundUser) {
      setError(
        lang === 'TH' 
          ? 'ไม่พบบัญชีผู้ใช้งานนี้ในระบบคลังพนักงาน ค้นหาด้วยรหัสพนักงาน (เช่น SAT0xxx)' 
          : lang === 'JP'
            ? 'この社員アカウントはシステムに見つかりません。社員番号を入力してください（例: SAT0xxx）。'
            : 'Employee record not found. Please log in using your Employee Number (e.g., SAT0xxx).'
      );
      return;
    }

    // Load local storage override for password or isFirstLogin flags
    const localStoreStr = localStorage.getItem('sumino_custom_passwords');
    let localPasswords: Record<string, { password?: string, isFirstLogin?: boolean }> = {};
    if (localStoreStr) {
      try {
        localPasswords = JSON.parse(localStoreStr);
      } catch (err) {
        console.error(err);
      }
    }

    const override = localPasswords[normalUsername];
    const activeUser = {
      ...foundUser,
      password: override?.password ?? foundUser.password,
      isFirstLogin: override?.isFirstLogin ?? foundUser.isFirstLogin
    };

    // Password evaluation
    // If the user has changed password, check against activeUser.password.
    // Otherwise, default password is their Employee Number (activeUser.username)
    const expectedPassword = activeUser.password || activeUser.username;

    if (password !== expectedPassword) {
      setError(
        lang === 'TH' 
          ? 'รหัสผ่านไม่ถูกต้อง กรุณาติดต่อผู้ดูแลระบบ DCC (Default password ของพนักงานคือ รหัสพนักงาน)' 
          : lang === 'JP'
            ? 'パスワードが正しくありません。システム管理者（DCC）にご連絡ください（初期パスワードは社員番号と同じです）。'
            : 'Incorrect password. (The default password is your Employee Number.)'
      );
      return;
    }

    // Save remember me configuration
    if (rememberMe) {
      localStorage.setItem('sumino_remember_me', 'true');
      localStorage.setItem('sumino_rememberED_username', activeUser.username);
    } else {
      localStorage.removeItem('sumino_remember_me');
      localStorage.removeItem('sumino_rememberED_username');
    }

    // Evaluation for First Time login
    // If the flag isFirstLogin is NOT false, we force first-time password reset!
    const isFirstTime = activeUser.isFirstLogin !== false;

    if (isFirstTime) {
      setTempUser(activeUser);
      setStep('change_password');
    } else {
      // Direct access log
      logAudit(activeUser, 'Login System', 'เข้าสู่ระบบสำเร็จผ่านทางเบราว์เซอร์');
      onLoginSuccess(activeUser);
    }
  };

  const handleChangePasswordSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!tempUser) return;

    // Enforce Password Policy:
    // 1. Min 8 characters
    // 2. Has uppercase letter
    // 3. Has number
    // 4. Has special character
    if (!meetsLength || !meetsUpper || !meetsNumber || !meetsSpecial) {
      setError(
        lang === 'TH' 
          ? 'รหัสผ่านใหม่ต้องมีอย่างน้อย 8 ตัวอักษร, มีตัวพิมพ์ใหญ่ภาษาอังกฤษ, ตัวเลข และอักขระพิเศษตามที่นโยบายความคุ้มครองระบบควบคุมประกาศใช้'
          : lang === 'JP'
            ? '新しいパスワードは、セキュリティポリシー（8文字以上、大文字、数字、特殊文字を含む）を満たす必要があります。'
            : 'New password must fulfill all security policies (8+ characters, uppercase, number, and special character).'
      );
      return;
    }

    if (newPassword !== confirmPassword) {
      setError(
        lang === 'TH' 
          ? 'การยืนยันรหัสผ่านไม่ตรงกัน กรุณากรอกใหม่อีกครั้ง' 
          : lang === 'JP'
            ? '確認用パスワードと一致しません。再入力してください。'
            : 'New password confirmation does not match.'
      );
      return;
    }

    // Protect against default password reuse
    if (newPassword === tempUser.username) {
      setError(
        lang === 'TH' 
          ? 'รหัสผ่านใหม่ต้องไม่ซ้ำกับรหัสผ่านเริ่มต้น (รหัสพนักงาน)' 
          : lang === 'JP'
            ? 'セキュリティ規則により、初期パスワード（社員番号）と同じパスワードは設定できません。'
            : 'For safety rules, you cannot reuse your default Employee Number as your new password.'
      );
      return;
    }

    // Save updated user properties with changed password
    const updatedUser: User = {
      ...tempUser,
      password: newPassword,
      isFirstLogin: false
    };

    // Save to local storage map for absolute persistence
    const localStoreStr = localStorage.getItem('sumino_custom_passwords');
    let localPasswords: Record<string, { password?: string, isFirstLogin?: boolean }> = {};
    if (localStoreStr) {
      try {
        localPasswords = JSON.parse(localStoreStr);
      } catch (err) {
        console.error(err);
      }
    }
    localPasswords[tempUser.username.toUpperCase()] = {
      password: newPassword,
      isFirstLogin: false
    };
    localStorage.setItem('sumino_custom_passwords', JSON.stringify(localPasswords));

    // Save to database
    fetch('/api/users', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updatedUser)
    })
      .then(res => {
        if (!res.ok) throw new Error('API saving failed');
        return res.json();
      })
      .then(() => {
        logAudit(updatedUser, 'First Login Password Reset', 'เปลี่ยนรหัสผ่านครั้งแรกตรงตามนโยบายเรียบร้อย สิทธิ์ใช้งานพร้อมเปิดใช้');
        onLoginSuccess(updatedUser);
      })
      .catch(err => {
        console.error(err);
        // Fallback to local login success even if API is slow or offline
        logAudit(updatedUser, 'First Login Password Reset (Offline)', 'เปลี่ยนรหัสผ่านครั้งแรกสำเร็จในเบราว์เซอร์เซสชัน');
        onLoginSuccess(updatedUser);
      });
  };

  const handleForgotPasswordSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setForgotSuccessMsg(null);

    const targetEmpNo = forgotEmpNo.trim().toUpperCase();
    const targetEmail = forgotEmail.trim().toLowerCase();

    // Verify if there is a matching user
    const matchedUser = allUsers.find(
      u => (u.username.toUpperCase() === targetEmpNo || u.id.toUpperCase() === targetEmpNo) && u.email.toLowerCase() === targetEmail
    );

    if (!matchedUser) {
      setError(
        lang === 'TH'
          ? 'ไม่พบข้อมูลพนักงานหรืออีเมลที่ระบุไม่ถูกต้อง กรุณาตรวจสอบข้อมูลกับแผนกบุคคลหรือผู้ดูแลเครื่อง DCC'
          : lang === 'JP'
            ? '社員番号またはご登録のメールアドレスに誤りがあります。DCC管理者または人事部門までお問い合わせください。'
            : 'No account matched the provided Employee ID and Email combination.'
      );
      return;
    }

    // Clean up local password memory upon reset
    const localStoreStr = localStorage.getItem('sumino_custom_passwords');
    if (localStoreStr) {
      try {
        const localPasswords = JSON.parse(localStoreStr);
        delete localPasswords[targetEmpNo];
        localStorage.setItem('sumino_custom_passwords', JSON.stringify(localPasswords));
      } catch (err) {
        console.error(err);
      }
    }

    // Reset password back to default (their Employee Number) and flag isFirstLogin to true (forces password policy reset)
    const updatedUser: User = {
      ...matchedUser,
      password: matchedUser.username, // resets to default employee no.
      isFirstLogin: true // requires they reset on next login
    };

    fetch('/api/users', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updatedUser)
    })
      .then(res => res.json())
      .then(() => {
        logAudit(matchedUser, 'Forgot Password Reset', 'ดำเนินการส่งคำสั่งคืนค่ารหัสผ่านเริ่มต้นโดยผู้ใช้งานยืนยันอีเมลจับคู่สำเร็จ');
        setForgotSuccessMsg(
          lang === 'TH'
            ? `สำเร็จ! ระบบได้คืนค่ารหัสผ่านเริ่มต้นสำหรับคุณ ${matchedUser.nameTh || matchedUser.name} เป็นรหัสพนักงานแล้ว (กรุณาทำเรื่องแจ้ง DCC แอดมินทราบสิทธิ์ของท่าน) ท่านสามารถเข้าสู่ระบบและตั้งรหัสผ่านใหม่ได้อย่างปลอดภัย`
            : lang === 'JP'
              ? `成功しました！${matchedUser.nameJp || matchedUser.nameTh || matchedUser.name} 様のパスワードを初期値（社員番号）に復元しました。（忘れたパスワード設定に関して必ずDCC管理者に通知をお願いします）その後、安全なパスワードを新しく設定してください。`
              : `Success! Password for ${matchedUser.nameEng} has been reset back to default (your Employee Number). Please notify the system DCC administrator and log in to set a secure password.`
        );
        setForgotEmpNo('');
        setForgotEmail('');
      })
      .catch(err => {
        console.error(err);
        setError('Reset failed. Database server offline.');
      });
  };

  const logAudit = (user: User, action: string, details: string) => {
    const auditLog = {
      id: 'log_' + Date.now(),
      timestamp: new Date().toISOString(),
      userId: user.id,
      username: user.username,
      role: user.role,
      action: action,
      details: `${user.nameEng || user.username} (${user.username}): ${details}`,
      ipAddress: '127.0.0.1'
    };

    fetch('/api/audits', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(auditLog)
    })
      .then(() => fetchLoginLogs())
      .catch(err => console.error(err));
  };

  if (showManual) {
    return (
      <div className="min-h-screen bg-slate-900 flex flex-col items-center justify-center p-4 relative overflow-y-auto font-sans text-slate-100 selection:bg-blue-600 selection:text-white">
        {/* Brand logo aesthetic lines */}
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-600 via-indigo-500 to-sky-500" />
        
        {/* Decorative vector grid pattern */}
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#1e293b_1px,transparent_1px),linear-gradient(to_bottom,#1e293b_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)] opacity-35 pointer-events-none" />

        <div className="w-full max-w-2xl relative z-10 py-8 flex justify-center">
          <UserManualView onBack={() => setShowManual(false)} lang={lang} />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-900 flex flex-col items-center justify-center p-4 relative overflow-y-auto font-sans text-slate-100 selection:bg-blue-600 selection:text-white">
      
      {/* Brand logo aesthetic lines */}
      <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-600 via-indigo-500 to-sky-500" />
      
      {/* Decorative vector grid pattern */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#1e293b_1px,transparent_1px),linear-gradient(to_bottom,#1e293b_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)] opacity-35 pointer-events-none" />

      {/* Main Container Core */}
      <div className="w-full max-w-lg relative z-10 py-8">
        
        {/* Dynamic Card Container Box */}
        <motion.div 
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.3 }}
          className="bg-slate-950/80 border border-slate-800 rounded-3xl p-6 md:p-8 shadow-2xl backdrop-blur-md"
        >
          
          {/* Language Selection Header - 2 Languages (TH / JP) */}
          <div className="flex justify-end items-center gap-1.5 mb-6 border-b border-slate-900 pb-3">
            <span className="text-[10px] font-mono text-slate-500 font-bold uppercase tracking-wider mr-1">
              {lang === 'TH' ? 'เปลี่ยนภาษา' : '言語選択'} :
            </span>
            <button
              type="button"
              onClick={() => setLang('TH')}
              className={`px-3 py-1 text-[10px] font-extrabold rounded-lg cursor-pointer transition-all ${
                lang === 'TH'
                  ? 'bg-blue-600 text-white font-black shadow-md shadow-blue-900/30 ring-1 ring-blue-500/50'
                  : 'bg-slate-900 text-slate-400 hover:bg-slate-800 hover:text-slate-200'
              }`}
            >
              TH ไทย
            </button>
            <button
              type="button"
              onClick={() => setLang('JP')}
              className={`px-3 py-1 text-[10px] font-extrabold rounded-lg cursor-pointer transition-all ${
                lang === 'JP'
                  ? 'bg-blue-600 text-white font-black shadow-md shadow-blue-900/30 ring-1 ring-blue-500/50'
                  : 'bg-slate-900 text-slate-400 hover:bg-slate-800 hover:text-slate-200'
              }`}
            >
              JP 日本語
            </button>
          </div>

          {/* Logo Heading Container */}
          <div className="flex flex-col items-center mb-6 text-center">
            <div className="w-14 h-14 bg-white p-2 rounded-2xl flex items-center justify-center border border-slate-800 shadow-xl mb-3">
              <a 
                href="https://drive.google.com/file/d/1X6luiQjo_b3hIDTbldt0VPvOQWdwxtpO/view?usp=sharing"
                target="_blank"
                rel="noopener noreferrer"
                title="View Logo in Google Drive"
                className="cursor-pointer hover:opacity-85 transition-opacity"
              >
                <img 
                  src="https://lh3.googleusercontent.com/d/1X6luiQjo_b3hIDTbldt0VPvOQWdwxtpO" 
                  alt="SUMINO Logo" 
                  className="max-h-full max-w-full object-contain"
                  referrerPolicy="no-referrer"
                />
              </a>
            </div>
            
            <h2 className="text-lg font-extrabold text-white tracking-tight">SUMINO AAPICO</h2>
            <p className="text-[11px] text-slate-400 font-medium tracking-wide mt-1">
              {lang === 'TH' ? 'ระบบควบคุมอนุมัติเอกสาร QMS ออนไลน์ (ISO 9001:2015)' : lang === 'JP' ? 'QMSオンラインDAR（文書改訂・登録申請）管理ポータル' : 'QMS Document Action Request (DAR) Control Portal'}
            </p>

            <button
              type="button"
              onClick={() => setShowManual(true)}
              className="mt-3.5 bg-blue-950/50 hover:bg-blue-900/40 text-blue-300 font-extrabold py-2 px-4 rounded-xl border border-blue-900/60 transition-all flex items-center justify-center gap-1.5 cursor-pointer text-[10px] uppercase tracking-wider"
            >
              <BookOpen className="w-3.5 h-3.5 text-blue-400 animate-pulse" />
              <span>{lang === 'TH' ? 'คู่มือแนะนำการใช้งานระบบ' : lang === 'JP' ? 'ポータル取扱説明書を開く' : 'Open User Manual & Guidelines'}</span>
            </button>
          </div>

          {step === 'login' && (
            /* LOGIN CARD */
            <form onSubmit={handleLoginSubmit} className="space-y-4">
              
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-300 uppercase tracking-wider block">
                  {lang === 'TH' ? 'รหัสพนักงาน (Employee ID)' : lang === 'JP' ? '社員番号 (Employee ID)' : 'Employee Number / Username'}
                </label>
                <div className="relative">
                  <span className="absolute left-3.5 top-2.5 text-slate-500 font-mono text-xs select-none">
                    ID
                  </span>
                  <input
                    type="text"
                    required
                    placeholder="e.g., SAT0xxx"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-800 rounded-xl pl-10 pr-4 py-2 text-xs text-white placeholder-slate-500 font-mono tracking-wider focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all font-semibold"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <div className="flex justify-between items-center">
                  <label className="text-[10px] font-bold text-slate-300 uppercase tracking-wider block">
                    {lang === 'TH' ? 'รหัสผ่าน (Password)' : lang === 'JP' ? 'パスワード (Password)' : 'Password'}
                  </label>
                  <button
                    type="button"
                    onClick={() => { setStep('forgot_password'); setError(null); }}
                    className="text-[10px] text-blue-400 hover:text-blue-300 hover:underline cursor-pointer"
                  >
                    {lang === 'TH' ? 'ลืมรหัสผ่าน? (Forgot Password)' : lang === 'JP' ? 'パスワードをお忘れですか？' : 'Forgot Password?'}
                  </button>
                </div>
                <div className="relative">
                  <span className="absolute left-3.5 top-2.5 text-slate-500">
                    <KeyRound className="w-3.5 h-3.5" />
                  </span>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-800 rounded-xl pl-10 pr-10 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all font-mono"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-2 text-slate-500 hover:text-slate-300 transition-colors cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                  </button>
                </div>
              </div>

              {/* Remember Login & Session Inactivity indicators in form */}
              <div className="flex items-center justify-between pt-1">
                <label className="flex items-center gap-2 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="rounded border-slate-800 bg-slate-900 text-blue-600 focus:ring-blue-500 focus:ring-offset-slate-950 w-3.5 h-3.5"
                  />
                  <span className="text-[11px] text-slate-300">
                    {lang === 'TH' ? 'จำผู้ใช้งาน (Remember Login)' : lang === 'JP' ? 'ログイン状態を保存する' : 'Remember Login'}
                  </span>
                </label>
                
                <span className="text-[10px] text-slate-500 flex items-center gap-1 font-mono">
                  <Clock className="w-3 h-3 text-emerald-500" />
                  <span>ISO Active Timeout (15m)</span>
                </span>
              </div>

              {error && (
                <div className="p-2.5 bg-rose-950/40 border border-rose-800/50 rounded-xl flex items-start gap-2 text-rose-300 text-xs leading-relaxed animate-pulse">
                  <ShieldAlert className="w-4 h-4 shrink-0 text-rose-400 mt-0.5" />
                  <span>{error}</span>
                </div>
              )}

              {/* Login Submit buttons */}
              <div className="space-y-2 pt-2">
                <button
                  type="submit"
                  className="w-full bg-blue-600 hover:bg-blue-500 text-white font-bold py-2.5 px-4 rounded-xl flex items-center justify-center gap-2 transition-all cursor-pointer shadow-lg shadow-blue-900/10 active:scale-[0.99]"
                >
                  <UserCheck className="w-4 h-4" />
                  <span>{lang === 'TH' ? 'เข้าสู่ระบบทำงาน' : lang === 'JP' ? 'サインイン / ログイン' : 'Sign in to Console'}</span>
                </button>
              </div>
            </form>
          )}

          {step === 'change_password' && (
            /* FIRST TIME CHANGE PASSWORD FORM ENFORCING PASSWORD POLICY */
            <form onSubmit={handleChangePasswordSubmit} className="space-y-4">
              
              <div className="p-3 bg-amber-950/20 border border-amber-900/40 rounded-xl text-amber-300 text-xs leading-relaxed">
                <div className="flex items-center gap-2 font-black uppercase tracking-wider mb-1 text-[10px]">
                  <Lock className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                  <span>{lang === 'TH' ? 'กฎความปลอดภัยทางเทคโนโลยีไอที (ISO Security Policy)' : 'IT Corporate Security Policy'}</span>
                </div>
                <p>
                  {lang === 'TH' 
                    ? `ยินดีต้อนรับคุณ ${tempUser?.name || ''} นี่คือการเข้าสู่ระบบครั้งแรกของคุณ กรุณากำหนดรหัสผ่านใหม่ที่ปลอดภัยเพื่อควบคุมระบบเอกสารคุณภาพองค์กร`
                    : `Welcome ${tempUser?.name || ''}. Since this is your first login session, you must establish a secure pass phrase before continuing.`
                  }
                </p>
              </div>

              {/* PASSWORD POLICY CHECKLIST VIEW */}
              <div className="p-3 bg-slate-900/90 border border-slate-800 rounded-xl space-y-1.5">
                <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                  {lang === 'TH' ? 'ข้อกำหนดรหัสผ่าน (Password Complexity Rules)' : 'Password Strength Guidelines'}
                </h4>
                <div className="grid grid-cols-2 gap-1.5 text-[10.5px]">
                  <div className="flex items-center gap-1.5">
                    <span className={`w-2 h-2 rounded-full ${meetsLength ? 'bg-emerald-500' : 'bg-rose-500'}`} />
                    <span className={meetsLength ? 'text-emerald-400 font-medium' : 'text-slate-400'}>
                      {lang === 'TH' ? 'อย่างน้อย 8 ตัวอักษร' : 'At least 8-chars'} ({newPassword.length}/8)
                    </span>
                  </div>
                  
                  <div className="flex items-center gap-1.5">
                    <span className={`w-2 h-2 rounded-full ${meetsUpper ? 'bg-emerald-500' : 'bg-rose-500'}`} />
                    <span className={meetsUpper ? 'text-emerald-400 font-medium' : 'text-slate-400'}>
                      {lang === 'TH' ? 'มีตัวพิมพ์ใหญ่ (A-Z)' : lang === 'JP' ? '英大文字を含む (A-Z)' : 'Uppercase letter'}
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <span className={`w-2 h-2 rounded-full ${meetsNumber ? 'bg-emerald-500' : 'bg-rose-500'}`} />
                    <span className={meetsNumber ? 'text-emerald-400 font-medium' : 'text-slate-400'}>
                      {lang === 'TH' ? 'มีตัวเลข (0-9)' : lang === 'JP' ? '半角数字を含む (0-9)' : 'Numeric digit'}
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <span className={`w-2 h-2 rounded-full ${meetsSpecial ? 'bg-emerald-500' : 'bg-rose-500'}`} />
                    <span className={meetsSpecial ? 'text-emerald-400 font-medium' : 'text-slate-400'}>
                      {lang === 'TH' ? 'มีอักขระพิเศษ (!@#$)' : lang === 'JP' ? '記号を含む (!@#$)' : 'Special mark'}
                    </span>
                  </div>
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-300 uppercase tracking-wider block">
                  {lang === 'TH' ? 'รหัสผ่านใหม่ (New Password)' : lang === 'JP' ? '新しいパスワード' : 'New Password'}
                </label>
                <div className="relative">
                  <input
                    type="password"
                    required
                    placeholder="e.g. Sumino#2026"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-2 text-xs text-white placeholder-slate-650 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all font-mono"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-300 uppercase tracking-wider block">
                  {lang === 'TH' ? 'ยืนยันรหัสผ่านใหม่ (Confirm Password)' : lang === 'JP' ? '新パスワード（再入力）' : 'Confirm Password'}
                </label>
                <input
                  type="password"
                  required
                  placeholder="Repeat new password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-2 text-xs text-white placeholder-slate-650 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all font-mono"
                />
              </div>

              {error && (
                <div className="p-2.5 bg-rose-950/40 border border-rose-800/50 rounded-xl flex items-start gap-2 text-rose-300 text-xs leading-relaxed">
                  <ShieldAlert className="w-4 h-4 shrink-0 text-rose-400 mt-0.5" />
                  <span>{error}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={!meetsLength || !meetsUpper || !meetsNumber || !meetsSpecial}
                className="w-full disabled:opacity-50 disabled:cursor-not-allowed bg-emerald-600 hover:bg-emerald-500 text-white font-bold py-2.5 px-4 rounded-xl flex items-center justify-center gap-2 transition-all cursor-pointer shadow-lg active:scale-[0.99]"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>{lang === 'TH' ? 'บันทึกรหัสผ่านและเข้าสู่ระบบ' : lang === 'JP' ? 'パスワードを保存してログイン' : 'Update & Launch Console'}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setStep('login');
                  setError(null);
                  setTempUser(null);
                }}
                className="w-full text-slate-400 hover:text-slate-300 text-xs font-semibold py-1 block text-center cursor-pointer"
              >
                {lang === 'TH' ? 'ย้อนกลับไปหน้าเข้าสู่ระบบ' : lang === 'JP' ? 'ログイン画面へ戻る' : 'Back to Login'}
              </button>

            </form>
          )}

          {step === 'forgot_password' && (
            /* FORGOT / RESET PASSWORD SYSTEM */
            <form onSubmit={handleForgotPasswordSubmit} className="space-y-4">
              
              <div className="p-3 bg-indigo-950/40 border border-indigo-900/40 rounded-xl text-indigo-300 text-xs leading-relaxed">
                <div className="flex items-center gap-2 font-black uppercase tracking-wider mb-1 text-[10px]">
                  <HelpCircle className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
                  <span>{lang === 'TH' ? 'ระบบกู้คืนรหัสผ่านด้วยตนเอง (Password Reset Module)' : lang === 'JP' ? 'パスワードのセルフリセット' : 'Self-Service Password Recovery'}</span>
                </div>
                <p>
                  {lang === 'TH'
                    ? 'กรอกรหัสประจำตัวพนักงานและอีเมลที่ผูกกับระบบเพื่อพิสูจน์ตัวตน ระบบจะรีเซ็ตรหัสกลับเป็นค่ารหัสเริ่มต้นพนักงาน (รหัสพนักงาน) ทันที'
                    : lang === 'JP'
                      ? 'ご登録の社員番号と会社のメールアドレスを入力してください。自動認証が成功すると、パスワードを一時的に初期設定値（社員番号と同じ）へ復元します。'
                      : 'Provide your Employee Number and registered email. Our database will restore your password to default (which requires a fresh secure reset upon next logon).'
                  }
                </p>
              </div>

              {forgotSuccessMsg && (
                <div className="p-3 bg-emerald-950/40 border border-emerald-800 text-emerald-300 text-xs rounded-xl flex items-start gap-2 leading-relaxed animate-fade-in">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  <span>{forgotSuccessMsg}</span>
                </div>
              )}

              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-300 uppercase tracking-wider block">
                  {lang === 'TH' ? 'รหัสประจำตัวพนักงาน (Employee Number)' : lang === 'JP' ? '社員番号 (Employee ID)' : 'Employee ID'}
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. SAT0xxx"
                  value={forgotEmpNo}
                  onChange={(e) => setForgotEmpNo(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-2 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-blue-500 font-mono font-bold uppercase"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-300 uppercase tracking-wider block">
                  {lang === 'TH' ? 'อีเมลบริษัท (Corporate Email)' : lang === 'JP' ? '会社メールアドレス' : 'Corporate Email Address'}
                </label>
                <input
                  type="email"
                  required
                  placeholder="e.g. wiraya.s@sumino-aapico.com"
                  value={forgotEmail}
                  onChange={(e) => setForgotEmail(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-2 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-blue-500 font-mono"
                />
              </div>

              {error && (
                <div className="p-2.5 bg-rose-950/40 border border-rose-800/50 rounded-xl flex items-start gap-2 text-rose-300 text-xs leading-relaxed animate-pulse">
                  <ShieldAlert className="w-4 h-4 shrink-0 text-rose-400 mt-0.5" />
                  <span>{error}</span>
                </div>
              )}

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => { setStep('login'); setError(null); setForgotSuccessMsg(null); }}
                  className="flex-1 bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-300 font-bold py-2 px-4 rounded-xl text-xs text-center transition-all cursor-pointer"
                >
                  {lang === 'TH' ? 'ยกเลิก / ย้อนกลับ' : lang === 'JP' ? 'キャンセル / 戻る' : 'Back to login'}
                </button>

                <button
                  type="submit"
                  className="flex-1 bg-indigo-600 hover:bg-indigo-500 text-white font-bold py-2 px-4 rounded-xl text-xs flex items-center justify-center gap-1.5 transition-all cursor-pointer"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>{lang === 'TH' ? 'ส่งคำร้องรีเซ็ต' : lang === 'JP' ? 'リセットを申請' : 'Reset My Password'}</span>
                </button>
              </div>

            </form>
          )}

          {/* REALTIME SYSTEM LOGIN LIVE LOGS SECTION */}
          <div className="mt-6 pt-5 border-t border-slate-900 space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-[10px] uppercase font-extrabold text-slate-400 flex items-center gap-1 font-mono tracking-widest">
                <History className="w-3.5 h-3.5 text-blue-500" />
                <span>{lang === 'TH' ? 'บันทึกการเข้าระบบแบบเรลไทม์ (Login Log)' : lang === 'JP' ? 'ログイン監査トレール (リアルタイム)' : 'Live Logon Audit Trails'}</span>
              </span>
              <button 
                type="button" 
                onClick={fetchLoginLogs}
                disabled={isLoadingLogs}
                className="text-[9px] text-slate-500 hover:text-slate-300 flex items-center gap-1"
              >
                <RefreshCw className={`w-2.5 h-2.5 ${isLoadingLogs ? 'animate-spin' : ''}`} />
                <span>Reload</span>
              </button>
            </div>

            <div className="space-y-1.5 text-[9px] font-mono max-h-24 overflow-y-auto bg-slate-950/40 p-2.5 border border-slate-900 rounded-xl scrollbar-none">
              {recentLoginLogs.map((log) => (
                <div key={log.id} className="flex justify-between items-start text-slate-400 leading-tight gap-2 py-0.5 border-b border-slate-900/40 last:border-0 hover:text-slate-200 transition-colors">
                  <div className="truncate max-w-[280px]">
                    <span className="text-blue-400 font-bold text-[8.5px] bg-blue-950/60 px-1 rounded mr-1">
                      {log.username}
                    </span>
                    <span>"{log.details.replace(/.+:\s*/, '')}"</span>
                  </div>
                  <span className="text-slate-500 shrink-0 select-none text-[8px]">
                    {log.timestamp.substring(11, 16)} UTC
                  </span>
                </div>
              ))}
              {recentLoginLogs.length === 0 && (
                <div className="text-center py-2 text-slate-600">
                  {lang === 'TH' ? 'ไม่มีบันทึกข้อมูลล็อกอินในช่วงเวลานี้' : lang === 'JP' ? '有効なログイン接続監査ログはありません。' : 'No connection logon signals recorded.'}
                </div>
              )}
            </div>
          </div>

          {/* Footer Copyright */}
          <div className="mt-6 text-center text-[10px] text-slate-600 font-mono border-t border-slate-900 pt-4">
            &copy; 2026 SUMINO AAPICO Co., Ltd. ALL RIGHTS RESERVED.
          </div>

        </motion.div>
      </div>
    </div>
  );
}
