import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import {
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
  Mail,
  RefreshCw,
  BookOpen,
  Cloud
} from 'lucide-react';
import { signInWithPopup } from 'firebase/auth';
import { auth, googleProvider } from '../firebase';
import { recordAuditEvent } from '../services/firebaseService';
import { User, AuditTrail } from '../types/dar';
import UserManualView from './UserManualView';
import { createUniqueId, ensureUniqueItemIds } from '../utils/uniqueId';
import { safeApiFetchJson } from '../utils/apiClient';
import { loadLocalAudits, upsertLocalUser } from '../utils/localPersistence';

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
  const _t = translations[lang];

  // States
  const [step, setStep] = useState<'login' | 'change_password' | 'forgot_password'>('login');
  const [showManual, setShowManual] = useState(false);
  const [identifier, setIdentifier] = useState(() => {
    return localStorage.getItem('sumino_rememberED_email') || localStorage.getItem('sumino_rememberED_username') || '';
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
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);

  // Password Checklist Indicator
  const meetsLength = newPassword.length >= 8;
  const meetsUpper = /[A-Z]/.test(newPassword);
  const meetsNumber = /[0-9]/.test(newPassword);
  const meetsSpecial = /[!@#$%^&*(),.?":{}|<>]/.test(newPassword);

  const loadLocalPasswords = (): Record<string, { password?: string; isFirstLogin?: boolean }> => {
    const localStoreStr = localStorage.getItem('sumino_custom_passwords');
    if (!localStoreStr) return {};
    try {
      return JSON.parse(localStoreStr);
    } catch (err) {
      console.error(err);
      return {};
    }
  };

  // Fetch recent login audits for the "Login Log" requirement
  const fetchLoginLogs = () => {
    setIsLoadingLogs(true);
    safeApiFetchJson<AuditTrail[]>('/api/audits')
      .then((res) => {
        const list = res.ok && Array.isArray(res.data) ? res.data : loadLocalAudits([]);
        const filtered = list
          .filter(
            log =>
              log.action.toLowerCase().includes('login') ||
              log.action.toLowerCase().includes('password') ||
              log.action.toLowerCase().includes('sign') ||
              log.action.toLowerCase().includes('session')
          )
          .slice(0, 5);
        setRecentLoginLogs(ensureUniqueItemIds(filtered));
      })
      .catch(err => console.error('Error fetching login audits:', err))
      .finally(() => setIsLoadingLogs(false));
  };

  useEffect(() => {
    fetchLoginLogs();
  }, []);

  const handleGoogleLogin = async () => {
    setError(null);
    setIsGoogleLoading(true);
    try {
      await signInWithPopup(auth, googleProvider);
      // Auth state listener in App.tsx will sync Firestore profile and complete sign-in
    } catch (err: any) {
      const code = err?.code || '';
      if (code === 'auth/popup-closed-by-user') {
        setError(
          lang === 'TH'
            ? 'หน้าต่างลงชื่อเข้าใช้ Google ถูกปิดก่อนเสร็จสิ้น กรุณาลองใหม่อีกครั้ง'
            : 'Googleサインインのポップアップが閉じられました。もう一度お試しください。'
        );
      } else if (code === 'auth/unauthorized-domain') {
        setError(
          lang === 'TH'
            ? `โดเมน ${window.location.hostname} ยังไม่ได้รับอนุญาตใน Firebase Console (Authentication → Settings → Authorized domains) ท่านสามารถเข้าสู่ระบบด้วยอีเมลองค์กรด้านบนได้ทันที`
            : `ドメイン ${window.location.hostname} は Firebase Authorized Domains に未登録です。上の社内メールアドレスでログインしてください。`
        );
      } else {
        setError(
          lang === 'TH'
            ? `ไม่สามารถเชื่อมต่อ Google / Firebase Auth ได้: ${err?.message || 'Unknown error'}`
            : `Google / Firebase認証に失敗しました: ${err?.message || 'Unknown error'}`
        );
      }
    } finally {
      setIsGoogleLoading(false);
    }
  };

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const normalizedInput = identifier.trim().toLowerCase();

    // Match primarily by corporate email, with Employee ID / internal ID fallback
    const candidates = allUsers.filter(
      u =>
        u.email.toLowerCase() === normalizedInput ||
        u.username.toLowerCase() === normalizedInput ||
        u.id.toLowerCase() === normalizedInput
    );

    if (candidates.length === 0) {
      setError(
        lang === 'TH'
          ? 'ไม่พบอีเมลองค์กรนี้ในระบบพนักงาน กรุณาตรวจสอบอีเมล (เช่น nakazawa.t@suminoaapico.com)'
          : 'この社内メールアドレスはシステムに登録されていません（例: nakazawa.t@suminoaapico.com）。'
      );
      return;
    }

    const localPasswords = loadLocalPasswords();

    // Resolve password override keyed primarily by unique user.id
    const resolvedCandidates = candidates.map(candidate => {
      const override =
        localPasswords[candidate.id] ||
        (candidates.length === 1 ? localPasswords[candidate.username.toUpperCase()] : undefined);
      return {
        ...candidate,
        password: override?.password ?? candidate.password,
        isFirstLogin: override?.isFirstLogin ?? candidate.isFirstLogin
      };
    });

    // Find matching candidate whose password matches (handles shared group emails cleanly)
    const activeUser = resolvedCandidates.find(candidate => {
      const expectedPassword = candidate.password || candidate.username;
      return password === expectedPassword;
    });

    if (!activeUser) {
      setError(
        lang === 'TH'
          ? 'รหัสผ่านไม่ถูกต้อง (รหัสผ่านเริ่มต้นสำหรับการเข้าใช้งานครั้งแรกคือ รหัสพนักงาน เช่น SAT0xxx)'
          : 'パスワードが正しくありません（初回ログイン時の初期パスワードは社員番号です 例: SAT0xxx）。'
      );
      return;
    }

    // Save remember me configuration
    if (rememberMe) {
      localStorage.setItem('sumino_remember_me', 'true');
      localStorage.setItem('sumino_rememberED_email', activeUser.email);
      localStorage.setItem('sumino_rememberED_username', activeUser.email);
    } else {
      localStorage.removeItem('sumino_remember_me');
      localStorage.removeItem('sumino_rememberED_email');
      localStorage.removeItem('sumino_rememberED_username');
    }

    // Force password change ONLY if user has not changed it yet (isFirstLogin !== false)
    const isFirstTime = activeUser.isFirstLogin !== false;

    if (isFirstTime) {
      setTempUser(activeUser);
      setStep('change_password');
    } else {
      logAudit(activeUser, 'Login System', `เข้าสู่ระบบด้วยอีเมล ${activeUser.email} สำเร็จ`);
      onLoginSuccess(activeUser);
    }
  };

  const handleChangePasswordSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!tempUser) return;

    if (!meetsLength || !meetsUpper || !meetsNumber || !meetsSpecial) {
      setError(
        lang === 'TH'
          ? 'รหัสผ่านใหม่ต้องมีอย่างน้อย 8 ตัวอักษร, มีตัวพิมพ์ใหญ่ภาษาอังกฤษ, ตัวเลข และอักขระพิเศษตามนโยบายความปลอดภัย'
          : '新しいパスワードはセキュリティポリシー（8文字以上、英大文字、数字、記号）を満たす必要があります。'
      );
      return;
    }

    if (newPassword !== confirmPassword) {
      setError(
        lang === 'TH'
          ? 'การยืนยันรหัสผ่านไม่ตรงกัน กรุณากรอกใหม่อีกครั้ง'
          : '確認用パスワードが一致しません。再入力してください。'
      );
      return;
    }

    if (newPassword === tempUser.username) {
      setError(
        lang === 'TH'
          ? 'รหัสผ่านใหม่ต้องไม่ซ้ำกับรหัสผ่านเริ่มต้น (รหัสพนักงาน)'
          : '初期パスワード（社員番号）と同じパスワードは設定できません。'
      );
      return;
    }

    const updatedUser: User = {
      ...tempUser,
      password: newPassword,
      isFirstLogin: false
    };

    const localPasswords = loadLocalPasswords();
    localPasswords[tempUser.id] = {
      password: newPassword,
      isFirstLogin: false
    };
    localStorage.setItem('sumino_custom_passwords', JSON.stringify(localPasswords));

    upsertLocalUser(updatedUser, allUsers);
    safeApiFetchJson('/api/users', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updatedUser)
    }).finally(() => {
      logAudit(updatedUser, 'First Login Password Reset', 'เปลี่ยนรหัสผ่านครั้งแรกตรงตามนโยบายเรียบร้อย สิทธิ์ใช้งานพร้อมเปิดใช้');
      onLoginSuccess(updatedUser);
    });
  };

  const handleForgotPasswordSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setForgotSuccessMsg(null);

    const targetEmpNo = forgotEmpNo.trim().toUpperCase();
    const targetEmail = forgotEmail.trim().toLowerCase();

    const matchedUser = allUsers.find(
      u =>
        (u.username.toUpperCase() === targetEmpNo || u.id.toUpperCase() === targetEmpNo) &&
        u.email.toLowerCase() === targetEmail
    );

    if (!matchedUser) {
      setError(
        lang === 'TH'
          ? 'ไม่พบข้อมูลรหัสพนักงานและอีเมลองค์กรที่ตรงกัน กรุณาตรวจสอบข้อมูลหรือแจ้งแอดมิน / เจ้าหน้าที่ DCC'
          : '社員番号と会社メールアドレスの組み合わせが見つかりません。システム管理者またはDCCにご連絡ください。'
      );
      return;
    }

    const localPasswords = loadLocalPasswords();
    delete localPasswords[matchedUser.id];
    delete localPasswords[targetEmpNo];
    localStorage.setItem('sumino_custom_passwords', JSON.stringify(localPasswords));

    const updatedUser: User = {
      ...matchedUser,
      password: matchedUser.username,
      isFirstLogin: true
    };

    upsertLocalUser(updatedUser, allUsers);
    safeApiFetchJson('/api/users', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updatedUser)
    }).finally(() => {
      logAudit(matchedUser, 'Forgot Password Reset', `ส่งคำสั่งรีเซ็ตรหัสผ่านเริ่มต้นสำหรับอีเมล ${matchedUser.email}`);
      setForgotSuccessMsg(
        lang === 'TH'
          ? `สำเร็จ! ระบบได้คืนค่ารหัสผ่านเริ่มต้นสำหรับคุณ ${matchedUser.nameTh || matchedUser.name} เป็นรหัสพนักงาน (${matchedUser.username}) แล้ว กรุณาแจ้งทางแอดมินและเข้าสู่ระบบด้วยอีเมลเพื่อตั้งรหัสผ่านใหม่`
          : `成功しました！${matchedUser.nameJp || matchedUser.nameEng || matchedUser.name} 様のパスワードを初期値（${matchedUser.username}）にリセットしました。管理者へご連絡の上、再ログインして新しいパスワードを設定してください。`
      );
      setForgotEmpNo('');
      setForgotEmail('');
    });
  };

  const logAudit = (user: User, action: string, details: string) => {
    const auditLog: AuditTrail = {
      id: createUniqueId('log'),
      timestamp: new Date().toISOString(),
      userId: user.id,
      username: user.username,
      role: user.role,
      action,
      details: `${user.nameEng || user.username} (${user.email}): ${details}`,
      ipAddress: '127.0.0.1'
    };

    recordAuditEvent(auditLog)
      .then(() => fetchLoginLogs())
      .catch(err => console.error(err));
  };

  if (showManual) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-sky-50 via-blue-50 to-sky-100 flex flex-col items-center justify-center p-4 relative overflow-y-auto font-sans text-slate-800 selection:bg-sky-600 selection:text-white">
        <div className="absolute top-0 left-0 w-full h-1.5 bg-gradient-to-r from-sky-400 via-blue-500 to-cyan-400" />
        <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(14,165,233,0.08)_1px,transparent_1px),linear-gradient(to_bottom,rgba(14,165,233,0.08)_1px,transparent_1px)] bg-[size:4rem_4rem] pointer-events-none" />

        <div className="w-full max-w-2xl relative z-10 py-8 flex justify-center">
          <UserManualView onBack={() => setShowManual(false)} lang={lang} />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-sky-50 via-blue-50 to-sky-100 flex flex-col items-center justify-center p-4 relative overflow-y-auto font-sans text-slate-800 selection:bg-sky-600 selection:text-white">
      {/* Top light-blue accent band */}
      <div className="absolute top-0 left-0 w-full h-1.5 bg-gradient-to-r from-sky-400 via-blue-500 to-cyan-400" />

      {/* Subtle architectural light-blue grid */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(14,165,233,0.08)_1px,transparent_1px),linear-gradient(to_bottom,rgba(14,165,233,0.08)_1px,transparent_1px)] bg-[size:4rem_4rem] pointer-events-none" />

      <div className="w-full max-w-lg relative z-10 py-8">
        <motion.div
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.25 }}
          className="bg-white/95 border border-sky-200 rounded-3xl p-6 md:p-8 shadow-xl shadow-sky-200/50 backdrop-blur-md"
        >
          {/* Language Selection Header - 2 Languages (TH / JP) */}
          <div className="flex justify-end items-center gap-2 mb-6 border-b border-sky-100 pb-3">
            <span className="text-[11px] font-semibold text-slate-500 mr-1">
              {lang === 'TH' ? 'เปลี่ยนภาษา' : '言語選択'}
            </span>
            <button
              type="button"
              onClick={() => setLang('TH')}
              className={`px-3 py-1.5 text-xs font-bold rounded-lg cursor-pointer transition-colors whitespace-nowrap shrink-0 ${
                lang === 'TH'
                  ? 'bg-sky-600 text-white shadow-sm'
                  : 'bg-sky-50 text-slate-600 hover:bg-sky-100 border border-sky-200'
              }`}
            >
              TH ไทย
            </button>
            <button
              type="button"
              onClick={() => setLang('JP')}
              className={`px-3 py-1.5 text-xs font-bold rounded-lg cursor-pointer transition-colors whitespace-nowrap shrink-0 ${
                lang === 'JP'
                  ? 'bg-sky-600 text-white shadow-sm'
                  : 'bg-sky-50 text-slate-600 hover:bg-sky-100 border border-sky-200'
              }`}
            >
              JP 日本語
            </button>
          </div>

          {/* Logo & Title */}
          <div className="flex flex-col items-center mb-6 text-center">
            <div className="w-16 h-16 bg-sky-50 p-2 rounded-2xl flex items-center justify-center border border-sky-200 shadow-sm mb-3">
              <img
                src="https://lh3.googleusercontent.com/d/1X6luiQjo_b3hIDTbldt0VPvOQWdwxtpO"
                alt="SUMINO Logo"
                className="max-h-full max-w-full object-contain"
                referrerPolicy="no-referrer"
              />
            </div>

            <h2 className="text-xl font-extrabold text-slate-900 tracking-tight">SUMINO AAPICO</h2>
            <p className="text-xs text-slate-500 font-medium mt-1">
              {lang === 'TH'
                ? 'ระบบควบคุมอนุมัติเอกสาร QMS ออนไลน์ (ISO 9001:2015)'
                : 'QMSオンラインDAR（文書改訂・登録申請）管理ポータル'}
            </p>

            <button
              type="button"
              onClick={() => setShowManual(true)}
              className="mt-3.5 bg-sky-50 hover:bg-sky-100 text-sky-700 font-bold py-2 px-4 rounded-xl border border-sky-200 transition-colors flex items-center justify-center gap-2 cursor-pointer text-xs whitespace-nowrap shrink-0"
            >
              <BookOpen className="w-4 h-4 text-sky-600" />
              <span>{lang === 'TH' ? 'คู่มือแนะนำการใช้งานระบบ' : 'ポータル取扱説明書を開く'}</span>
            </button>
          </div>

          {step === 'login' && (
            <div className="space-y-4">
              {/* Primary Firebase Auth Google Login */}
              <button
                type="button"
                disabled={isGoogleLoading}
                onClick={handleGoogleLogin}
                className="w-full bg-white hover:bg-sky-50 text-slate-800 font-bold py-2.5 px-4 rounded-xl border border-sky-300 flex items-center justify-center gap-2.5 transition-colors cursor-pointer shadow-sm disabled:opacity-60"
              >
                <Cloud className="w-4 h-4 text-sky-600" />
                <span>
                  {isGoogleLoading
                    ? lang === 'TH'
                      ? 'กำลังเชื่อมต่อ Firebase Auth...'
                      : 'Firebase認証中...'
                    : lang === 'TH'
                    ? 'เข้าสู่ระบบด้วย Google (เชื่อมต่อ Cloud Firestore)'
                    : 'Googleでサインイン (Cloud Firestore連携)'}
                </span>
              </button>

              <div className="relative flex items-center py-1">
                <div className="flex-grow border-t border-sky-100" />
                <span className="shrink mx-3 text-[11px] font-semibold text-slate-400">
                  {lang === 'TH' ? 'หรือเข้าสู่ระบบด้วยอีเมลองค์กร' : 'または社内メールでログイン'}
                </span>
                <div className="flex-grow border-t border-sky-100" />
              </div>

              <form onSubmit={handleLoginSubmit} className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700 block">
                    {lang === 'TH' ? 'อีเมลองค์กร (Corporate Email)' : '社内メールアドレス (Corporate Email)'}
                  </label>
                  <div className="relative">
                    <span className="absolute left-3.5 top-2.5 text-sky-600">
                      <Mail className="w-4 h-4" />
                    </span>
                    <input
                      type="text"
                      required
                      placeholder="e.g., nakazawa.t@suminoaapico.com"
                      value={identifier}
                      onChange={(e) => setIdentifier(e.target.value)}
                      className="w-full bg-sky-50/40 border border-sky-200 rounded-xl pl-10 pr-4 py-2.5 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-500/20 transition-all font-medium"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <div className="flex justify-between items-center">
                    <label className="text-xs font-bold text-slate-700 block">
                      {lang === 'TH' ? 'รหัสผ่าน (Password)' : 'パスワード (Password)'}
                    </label>
                    <button
                      type="button"
                      onClick={() => {
                        setStep('forgot_password');
                        setError(null);
                      }}
                      className="text-xs text-sky-600 hover:text-sky-700 hover:underline cursor-pointer font-semibold"
                    >
                      {lang === 'TH' ? 'ลืมรหัสผ่าน? (Reset Password)' : 'パスワードをお忘れですか？'}
                    </button>
                  </div>
                  <div className="relative">
                    <span className="absolute left-3.5 top-2.5 text-sky-600">
                      <KeyRound className="w-4 h-4" />
                    </span>
                    <input
                      type={showPassword ? 'text' : 'password'}
                      required
                      placeholder="••••••••"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full bg-sky-50/40 border border-sky-200 rounded-xl pl-10 pr-10 py-2.5 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-500/20 transition-all font-mono"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-2.5 text-slate-400 hover:text-sky-600 transition-colors cursor-pointer"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-1">
                  <label className="flex items-center gap-2 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={rememberMe}
                      onChange={(e) => setRememberMe(e.target.checked)}
                      className="rounded border-sky-300 bg-white text-sky-600 focus:ring-sky-500 w-4 h-4"
                    />
                    <span className="text-xs text-slate-600">
                      {lang === 'TH' ? 'จำอีเมลผู้ใช้งาน (Remember Login)' : 'ログイン情報を保存する'}
                    </span>
                  </label>

                  <span className="text-[11px] text-slate-500 flex items-center gap-1 font-mono tabular-nums">
                    <Clock className="w-3.5 h-3.5 text-sky-600" />
                    <span>Timeout 15m</span>
                  </span>
                </div>

                {error && (
                  <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl flex items-start gap-2 text-rose-700 text-xs leading-relaxed">
                    <ShieldAlert className="w-4 h-4 shrink-0 text-rose-600 mt-0.5" />
                    <span>{error}</span>
                  </div>
                )}

                <div className="pt-2">
                  <button
                    type="submit"
                    className="w-full bg-sky-600 hover:bg-sky-700 text-white font-bold py-2.5 px-4 rounded-xl flex items-center justify-center gap-2 transition-colors cursor-pointer shadow-md shadow-sky-500/20"
                  >
                    <UserCheck className="w-4 h-4" />
                    <span>{lang === 'TH' ? 'เข้าสู่ระบบทำงาน' : 'サインイン / ログイン'}</span>
                  </button>
                </div>
              </form>
            </div>
          )}

          {step === 'change_password' && (
            <form onSubmit={handleChangePasswordSubmit} className="space-y-4">
              <div className="p-3.5 bg-sky-50 border border-sky-200 rounded-xl text-slate-700 text-xs leading-relaxed">
                <div className="flex items-center gap-2 font-bold text-sky-800 mb-1">
                  <Lock className="w-4 h-4 text-sky-600 shrink-0" />
                  <span>{lang === 'TH' ? 'ตั้งรหัสผ่านใหม่สำหรับการเข้าใช้งานครั้งแรก' : '初回ログイン時のパスワード設定'}</span>
                </div>
                <p>
                  {lang === 'TH'
                    ? `ยินดีต้อนรับคุณ ${tempUser?.nameTh || tempUser?.name || ''} กรุณากำหนดรหัสผ่านใหม่ที่ปลอดภัย หลังจากตั้งค่าแล้วระบบจะจดจำรหัสผ่านนี้ไว้ใช้งานในครั้งถัดไป`
                    : `${tempUser?.nameJp || tempUser?.nameEng || tempUser?.name || ''} 様、初回ログインのため新しいパスワードを設定してください。設定後はそのまま次回以降もご利用いただけます。`}
                </p>
              </div>

              <div className="p-3 bg-sky-50/50 border border-sky-200 rounded-xl space-y-2">
                <h4 className="text-xs font-bold text-slate-700">
                  {lang === 'TH' ? 'ข้อกำหนดรหัสผ่าน (Password Policy)' : 'パスワード要件'}
                </h4>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div className="flex items-center gap-1.5">
                    <CheckCircle2 className={`w-3.5 h-3.5 ${meetsLength ? 'text-emerald-600' : 'text-slate-300'}`} />
                    <span className={meetsLength ? 'text-emerald-700 font-semibold' : 'text-slate-500'}>
                      {lang === 'TH' ? 'อย่างน้อย 8 ตัวอักษร' : '8文字以上'} ({newPassword.length}/8)
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <CheckCircle2 className={`w-3.5 h-3.5 ${meetsUpper ? 'text-emerald-600' : 'text-slate-300'}`} />
                    <span className={meetsUpper ? 'text-emerald-700 font-semibold' : 'text-slate-500'}>
                      {lang === 'TH' ? 'ตัวพิมพ์ใหญ่ (A-Z)' : '英大文字 (A-Z)'}
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <CheckCircle2 className={`w-3.5 h-3.5 ${meetsNumber ? 'text-emerald-600' : 'text-slate-300'}`} />
                    <span className={meetsNumber ? 'text-emerald-700 font-semibold' : 'text-slate-500'}>
                      {lang === 'TH' ? 'มีตัวเลข (0-9)' : '数字 (0-9)'}
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <CheckCircle2 className={`w-3.5 h-3.5 ${meetsSpecial ? 'text-emerald-600' : 'text-slate-300'}`} />
                    <span className={meetsSpecial ? 'text-emerald-700 font-semibold' : 'text-slate-500'}>
                      {lang === 'TH' ? 'อักขระพิเศษ (!@#$)' : '記号 (!@#$)'}
                    </span>
                  </div>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 block">
                  {lang === 'TH' ? 'รหัสผ่านใหม่ (New Password)' : '新しいパスワード'}
                </label>
                <input
                  type="password"
                  required
                  placeholder="e.g. Sumino#2026"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="w-full bg-sky-50/40 border border-sky-200 rounded-xl px-4 py-2.5 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-500/20 font-mono"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 block">
                  {lang === 'TH' ? 'ยืนยันรหัสผ่านใหม่ (Confirm Password)' : '新パスワード（再入力）'}
                </label>
                <input
                  type="password"
                  required
                  placeholder="Repeat new password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="w-full bg-sky-50/40 border border-sky-200 rounded-xl px-4 py-2.5 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-500/20 font-mono"
                />
              </div>

              {error && (
                <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl flex items-start gap-2 text-rose-700 text-xs leading-relaxed">
                  <ShieldAlert className="w-4 h-4 shrink-0 text-rose-600 mt-0.5" />
                  <span>{error}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={!meetsLength || !meetsUpper || !meetsNumber || !meetsSpecial}
                className="w-full disabled:opacity-50 disabled:cursor-not-allowed bg-sky-600 hover:bg-sky-700 text-white font-bold py-2.5 px-4 rounded-xl flex items-center justify-center gap-2 transition-colors cursor-pointer shadow-md"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>{lang === 'TH' ? 'บันทึกรหัสผ่านและเข้าสู่ระบบ' : 'パスワードを保存してログイン'}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setStep('login');
                  setError(null);
                  setTempUser(null);
                }}
                className="w-full text-slate-500 hover:text-sky-700 text-xs font-semibold py-1 block text-center cursor-pointer"
              >
                {lang === 'TH' ? 'ย้อนกลับไปหน้าเข้าสู่ระบบ' : 'ログイン画面へ戻る'}
              </button>
            </form>
          )}

          {step === 'forgot_password' && (
            <form onSubmit={handleForgotPasswordSubmit} className="space-y-4">
              <div className="p-3.5 bg-sky-50 border border-sky-200 rounded-xl text-slate-700 text-xs leading-relaxed">
                <div className="flex items-center gap-2 font-bold text-sky-800 mb-1">
                  <HelpCircle className="w-4 h-4 text-sky-600 shrink-0" />
                  <span>{lang === 'TH' ? 'ขอรีเซ็ตรหัสผ่าน (Reset Password)' : 'パスワードリセット'}</span>
                </div>
                <p>
                  {lang === 'TH'
                    ? 'กรอกรหัสพนักงานและอีเมลองค์กรของท่าน เพื่อส่งคำขอคืนค่ารหัสผ่านกลับเป็นค่าเริ่มต้น (รหัสพนักงาน) และกรุณาแจ้งทางแอดมินรับทราบ'
                    : '社員番号と会社メールアドレスを入力してください。パスワードを初期値（社員番号）にリセットし、管理者へ通知記録を残します。'}
                </p>
              </div>

              {forgotSuccessMsg && (
                <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs rounded-xl flex items-start gap-2 leading-relaxed">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span>{forgotSuccessMsg}</span>
                </div>
              )}

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 block">
                  {lang === 'TH' ? 'รหัสพนักงาน (Employee Number)' : '社員番号 (Employee ID)'}
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. SAT0492"
                  value={forgotEmpNo}
                  onChange={(e) => setForgotEmpNo(e.target.value)}
                  className="w-full bg-sky-50/40 border border-sky-200 rounded-xl px-4 py-2.5 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-sky-500 font-mono font-bold uppercase"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 block">
                  {lang === 'TH' ? 'อีเมลองค์กร (Corporate Email)' : '会社メールアドレス'}
                </label>
                <input
                  type="email"
                  required
                  placeholder="e.g. konishi.y@suminoaapico.com"
                  value={forgotEmail}
                  onChange={(e) => setForgotEmail(e.target.value)}
                  className="w-full bg-sky-50/40 border border-sky-200 rounded-xl px-4 py-2.5 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-sky-500 font-mono"
                />
              </div>

              {error && (
                <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl flex items-start gap-2 text-rose-700 text-xs leading-relaxed">
                  <ShieldAlert className="w-4 h-4 shrink-0 text-rose-600 mt-0.5" />
                  <span>{error}</span>
                </div>
              )}

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setStep('login');
                    setError(null);
                    setForgotSuccessMsg(null);
                  }}
                  className="flex-1 bg-white hover:bg-sky-50 border border-sky-200 text-slate-700 font-bold py-2.5 px-4 rounded-xl text-xs text-center transition-colors cursor-pointer"
                >
                  {lang === 'TH' ? 'ยกเลิก / ย้อนกลับ' : '戻る'}
                </button>

                <button
                  type="submit"
                  className="flex-1 bg-sky-600 hover:bg-sky-700 text-white font-bold py-2.5 px-4 rounded-xl text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>{lang === 'TH' ? 'แจ้งรีเซ็ตรหัสผ่าน' : 'リセットを申請'}</span>
                </button>
              </div>
            </form>
          )}

          {/* REALTIME SYSTEM LOGIN LOGS SECTION */}
          <div className="mt-6 pt-5 border-t border-sky-100 space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-[11px] font-bold text-slate-600 flex items-center gap-1.5">
                <History className="w-3.5 h-3.5 text-sky-600" />
                <span>{lang === 'TH' ? 'บันทึกการเข้าระบบล่าสุด (Login Log)' : '最近のログイン記録'}</span>
              </span>
              <button
                type="button"
                onClick={fetchLoginLogs}
                disabled={isLoadingLogs}
                className="text-xs text-sky-600 hover:text-sky-700 flex items-center gap-1 cursor-pointer font-medium"
              >
                <RefreshCw className={`w-3 h-3 ${isLoadingLogs ? 'animate-spin' : ''}`} />
                <span>{lang === 'TH' ? 'รีเฟรช' : '更新'}</span>
              </button>
            </div>

            <div className="space-y-1.5 text-[11px] font-mono tabular-nums max-h-28 overflow-y-auto bg-sky-50/60 p-3 border border-sky-200 rounded-xl">
              {recentLoginLogs.map((log) => (
                <div
                  key={log.id}
                  className="flex justify-between items-start text-slate-600 leading-tight gap-2 py-1 border-b border-sky-100 last:border-0"
                >
                  <div className="truncate max-w-[300px]">
                    <span className="text-sky-700 font-bold mr-1.5">{log.username}</span>
                    <span className="text-slate-400 mr-1.5">·</span>
                    <span>{log.details.replace(/.+:\s*/, '')}</span>
                  </div>
                  <span className="text-slate-400 shrink-0 select-none text-[10px]">
                    {log.timestamp.substring(11, 16)} UTC
                  </span>
                </div>
              ))}
              {recentLoginLogs.length === 0 && (
                <div className="text-center py-2 text-slate-400">
                  {lang === 'TH' ? 'ยังไม่มีบันทึกการเข้าสู่ระบบ' : 'ログイン履歴はまだありません。'}
                </div>
              )}
            </div>
          </div>

          <div className="mt-6 text-center text-[11px] text-slate-400 font-mono border-t border-sky-100 pt-4">
            &copy; 2026 SUMINO AAPICO Co., Ltd. ALL RIGHTS RESERVED.
          </div>
        </motion.div>
      </div>
    </div>
  );
}
