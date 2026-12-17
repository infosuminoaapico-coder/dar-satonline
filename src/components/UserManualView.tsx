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
  Mail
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
      titleTh: '1. การลงชื่อเข้าใช้งานด้วยอีเมลองค์กร (Login System)',
      titleJp: '1. 社内メールアドレスでのログイン方法',
      icon: <UserCheck className="w-5 h-5 text-sky-600" />,
      contentTh: (
        <div className="space-y-4">
          <p className="text-slate-600 text-xs leading-relaxed">
            ท่านสามารถเข้าใช้งานระบบควบคุมเอกสารและอนุมัติออนไลน์โดยใช้อีเมลองค์กรตามขั้นตอนต่อไปนี้:
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 pt-1">
            <div className="bg-sky-50/70 p-4 rounded-xl border border-sky-200">
              <div className="text-sky-700 font-bold text-xs mb-1">ขั้นตอนที่ 1 · กรอกอีเมลองค์กร</div>
              <p className="text-slate-600 text-xs leading-relaxed">
                ระบุอีเมลองค์กรของท่าน (เช่น <code className="text-sky-800 bg-white px-1.5 py-0.5 rounded border border-sky-200 font-mono">konishi.y@suminoaapico.com</code> หรือ <code className="text-sky-800 bg-white px-1.5 py-0.5 rounded border border-sky-200 font-mono">yenrude.b@suminoaapico.com</code>) ในช่องเข้าสู่ระบบ
              </p>
            </div>

            <div className="bg-sky-50/70 p-4 rounded-xl border border-sky-200">
              <div className="text-sky-700 font-bold text-xs mb-1">ขั้นตอนที่ 2 · รหัสผ่านเริ่มต้น</div>
              <p className="text-slate-600 text-xs leading-relaxed">
                สำหรับการเข้าใช้งานครั้งแรก รหัสผ่านเริ่มต้นคือ <strong>รหัสพนักงานของท่าน</strong> (เช่น <code className="text-sky-800 bg-white px-1.5 py-0.5 rounded border border-sky-200 font-mono">SAT0xxx</code>)
              </p>
            </div>

            <div className="bg-white p-4 rounded-xl border border-sky-200 col-span-1 md:col-span-2">
              <div className="flex items-center gap-1.5 text-sky-800 font-bold text-xs mb-1">
                <ShieldCheck className="w-4 h-4 text-sky-600" />
                <span>การเปลี่ยนรหัสผ่านครั้งแรกและจดจำรหัสผ่าน</span>
              </div>
              <p className="text-slate-600 text-xs leading-relaxed">
                เมื่อเข้าสู่ระบบครั้งแรก ระบบจะให้กำหนดรหัสผ่านใหม่ (อย่างน้อย 8 ตัวอักษร, มีตัวพิมพ์ใหญ่ A-Z, ตัวเลข 0-9 และอักขระพิเศษ) หลังจากเปลี่ยนแล้วระบบจะจดจำรหัสผ่านของท่านไว้ใช้ในครั้งถัดไปโดยไม่ต้องเปลี่ยนอีก ยกเว้นกรณีลืมรหัสผ่านสามารถกด Reset Password เพื่อแจ้งแอดมินได้
              </p>
            </div>
          </div>
        </div>
      ),
      contentJp: (
        <div className="space-y-4">
          <p className="text-slate-600 text-xs leading-relaxed">
            社内メールアドレスを使用してオンラインQMSポータルへ安全にログインする手順です：
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 pt-1">
            <div className="bg-sky-50/70 p-4 rounded-xl border border-sky-200">
              <div className="text-sky-700 font-bold text-xs mb-1">ステップ 1 · 社内メールアドレス</div>
              <p className="text-slate-600 text-xs leading-relaxed">
                ご登録の社内メールアドレス（例: <code className="text-sky-800 bg-white px-1.5 py-0.5 rounded border border-sky-200 font-mono">konishi.y@suminoaapico.com</code>）を入力します。
              </p>
            </div>

            <div className="bg-sky-50/70 p-4 rounded-xl border border-sky-200">
              <div className="text-sky-700 font-bold text-xs mb-1">ステップ 2 · 初期パスワード</div>
              <p className="text-slate-600 text-xs leading-relaxed">
                初回ログイン時のパスワードは、ご自身の <strong>社員番号（SAT0xxx）</strong> と同じです。
              </p>
            </div>

            <div className="bg-white p-4 rounded-xl border border-sky-200 col-span-1 md:col-span-2">
              <div className="flex items-center gap-1.5 text-sky-800 font-bold text-xs mb-1">
                <ShieldCheck className="w-4 h-4 text-sky-600" />
                <span>初回パスワード変更と設定保持</span>
              </div>
              <p className="text-slate-600 text-xs leading-relaxed">
                初回ログイン時のみ、8文字以上・英大文字・数字・記号を含む新しいパスワードを設定します。一度変更すると次回以降は再設定不要です。忘れた場合は「Reset Password」から管理者へリセット申請を行ってください。
              </p>
            </div>
          </div>
        </div>
      )
    },
    {
      id: 1,
      titleTh: '2. การอัปโหลดลายเซ็นดิจิทัล (Digital Signature)',
      titleJp: '2. プロフィール設定・電子署名の登録',
      icon: <Upload className="w-5 h-5 text-sky-600" />,
      contentTh: (
        <div className="space-y-4">
          <p className="text-slate-600 text-xs leading-relaxed">
            พนักงานสามารถตั้งค่าลายเซ็นดิจิทัลไว้ในโปรไฟล์ส่วนตัวเพื่อใช้ลงนามในเอกสาร DAR อัตโนมัติได้ 2 วิธี:
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 pt-1">
            <div className="bg-sky-50/70 p-4 rounded-xl border border-sky-200">
              <div className="flex items-center gap-1.5 text-sky-700 font-bold text-xs mb-1">
                <MousePointerClick className="w-4 h-4 text-sky-600" />
                <span>วิธีที่ 1 · วาดลายเซ็นบนหน้าจอ</span>
              </div>
              <p className="text-slate-600 text-xs leading-relaxed">
                ไปที่เมนู <strong>"โปรไฟล์ & ลายเซ็นส่วนตัว"</strong> แล้วใช้เมาส์หรือหน้าจอสัมผัสวาดลายเซ็นของท่าน จากนั้นกดบันทึก
              </p>
            </div>

            <div className="bg-sky-50/70 p-4 rounded-xl border border-sky-200">
              <div className="flex items-center gap-1.5 text-sky-700 font-bold text-xs mb-1">
                <Smartphone className="w-4 h-4 text-sky-600" />
                <span>วิธีที่ 2 · อัปโหลดรูปลายเซ็น</span>
              </div>
              <p className="text-slate-600 text-xs leading-relaxed">
                กดปุ่ม <strong>"อัปโหลดรูปลายเซ็น"</strong> เพื่อเลือกไฟล์ภาพลายเซ็น (.png, .jpg) จากคอมพิวเตอร์หรือมือถือ ระบบจะจัดเก็บและนำไปใช้ลงนามทันที
              </p>
            </div>
          </div>
        </div>
      ),
      contentJp: (
        <div className="space-y-4">
          <p className="text-slate-600 text-xs leading-relaxed">
            電子承認ワークフローで使用する署名は、次の2通りの方法で登録できます：
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 pt-1">
            <div className="bg-sky-50/70 p-4 rounded-xl border border-sky-200">
              <div className="flex items-center gap-1.5 text-sky-700 font-bold text-xs mb-1">
                <MousePointerClick className="w-4 h-4 text-sky-600" />
                <span>方法A · 画面上に直接手書き</span>
              </div>
              <p className="text-slate-600 text-xs leading-relaxed">
                <strong>「プロフィール・署名設定」</strong> 画面を開き、マウスやタッチ画面で署名を描いて保存します。
              </p>
            </div>

            <div className="bg-sky-50/70 p-4 rounded-xl border border-sky-200">
              <div className="flex items-center gap-1.5 text-sky-700 font-bold text-xs mb-1">
                <Smartphone className="w-4 h-4 text-sky-600" />
                <span>方法B · 署名画像のアップロード</span>
              </div>
              <p className="text-slate-600 text-xs leading-relaxed">
                <strong>「署名画像をアップロード」</strong> ボタンから画像ファイル（PNG/JPG）を選択して登録できます。
              </p>
            </div>
          </div>
        </div>
      )
    },
    {
      id: 2,
      titleTh: '3. การสร้างเอกสาร DAR และติ๊กส่งอีเมลผู้เกี่ยวข้อง',
      titleJp: '3. DAR申請書作成と関係者メール通知',
      icon: <FileText className="w-5 h-5 text-sky-600" />,
      contentTh: (
        <div className="space-y-4">
          <p className="text-slate-600 text-xs leading-relaxed">
            ขั้นตอนการสร้างแบบฟอร์มขอดำเนินการด้านเอกสาร (DAR) และการแจ้งเตือนอีเมลไปยังผู้ที่เกี่ยวข้อง:
          </p>
          <div className="space-y-2.5 text-slate-700 text-xs">
            <div className="flex items-start gap-2.5 bg-sky-50/50 p-3 rounded-xl border border-sky-100">
              <span className="bg-sky-600 text-white font-mono w-5 h-5 rounded-full flex items-center justify-center font-bold text-[11px] shrink-0">1</span>
              <div>
                <strong>สร้างใบคำขอใหม่:</strong> กดปุ่ม <strong>+ สร้างคำร้อง DAR ใหม่</strong> ระบบจะดึงข้อมูลแผนกและช่อง <strong>Section</strong> จากคอลัมน์ Division ของผู้ใช้งานให้อัตโนมัติ
              </div>
            </div>

            <div className="flex items-start gap-2.5 bg-sky-50/50 p-3 rounded-xl border border-sky-100">
              <span className="bg-sky-600 text-white font-mono w-5 h-5 rounded-full flex items-center justify-center font-bold text-[11px] shrink-0">2</span>
              <div>
                <strong>กรอกรายละเอียดเอกสาร:</strong> เลือกวัตถุประสงค์ ประเภทเอกสาร กรอกรหัสเอกสาร ชื่อเอกสาร และรายละเอียดการเปลี่ยนแปลง พร้อมตารางแจกจ่ายแผนกที่เกี่ยวข้อง
              </div>
            </div>

            <div className="flex items-start gap-2.5 bg-sky-50/50 p-3 rounded-xl border border-sky-100">
              <span className="bg-sky-600 text-white font-mono w-5 h-5 rounded-full flex items-center justify-center font-bold text-[11px] shrink-0">3</span>
              <div className="flex items-start gap-1.5">
                <div>
                  <strong className="inline-flex items-center gap-1"><Mail className="w-3.5 h-3.5 text-sky-600" /> ติ๊กและส่งอีเมลถึงผู้เกี่ยวข้อง:</strong> เลือกติ๊กถูก (Checkbox) รายชื่อผู้ที่เกี่ยวข้องในหน่วยงานหรือผู้อนุมัติที่ต้องการแจ้ง จากนั้นกดปุ่ม <strong>ส่งอีเมล์แจ้งเตือนผู้ที่เลือก</strong> หรือเปิดส่งผ่านโปรแกรมอีเมลได้ทันที
                </div>
              </div>
            </div>
          </div>
        </div>
      ),
      contentJp: (
        <div className="space-y-4">
          <p className="text-slate-600 text-xs leading-relaxed">
            DAR文書処置申請書の作成および関係者へのメール通知手順：
          </p>
          <div className="space-y-2.5 text-slate-700 text-xs">
            <div className="flex items-start gap-2.5 bg-sky-50/50 p-3 rounded-xl border border-sky-100">
              <span className="bg-sky-600 text-white font-mono w-5 h-5 rounded-full flex items-center justify-center font-bold text-[11px] shrink-0">1</span>
              <div>
                <strong>新規申請作成：</strong>「+ Create DAR Form」をクリックすると、所属部門とSection欄にユーザーのDivision情報が自動入力されます。
              </div>
            </div>

            <div className="flex items-start gap-2.5 bg-sky-50/50 p-3 rounded-xl border border-sky-100">
              <span className="bg-sky-600 text-white font-mono w-5 h-5 rounded-full flex items-center justify-center font-bold text-[11px] shrink-0">2</span>
              <div>
                <strong>文書情報の入力：</strong>申請目的・文書種別・文書番号・変更詳細および配布先部数を入力します。
              </div>
            </div>

            <div className="flex items-start gap-2.5 bg-sky-50/50 p-3 rounded-xl border border-sky-100">
              <span className="bg-sky-600 text-white font-mono w-5 h-5 rounded-full flex items-center justify-center font-bold text-[11px] shrink-0">3</span>
              <div>
                <strong>関係者チェック＆メール通知：</strong>関連社員を一覧からチェック選択し、「選択した関係者へメール通知」ボタンで一括送信できます。
              </div>
            </div>
          </div>
        </div>
      )
    },
    {
      id: 3,
      titleTh: '4. การดูสถานะการดำเนินการแต่ละขั้นตอน (Workflow Tracker)',
      titleJp: '4. 承認ステータス・進捗の確認方法',
      icon: <Activity className="w-5 h-5 text-sky-600" />,
      contentTh: (
        <div className="space-y-4">
          <p className="text-slate-600 text-xs leading-relaxed">
            ท่านสามารถดูได้ทันทีว่าเอกสารที่ยื่นคำขอไว้ดำเนินงานถึงขั้นตอนใดแล้วในหน้า <strong>แดชบอร์ด</strong> และ <strong>รายการคำขอของฉัน</strong>:
          </p>

          <div className="space-y-2.5 text-xs">
            <div className="p-3 bg-sky-50/60 border border-sky-200 rounded-xl flex items-center justify-between gap-3">
              <span className="font-bold text-amber-700 shrink-0">1. รอหัวหน้าแผนกอนุมัติ</span>
              <span className="text-slate-600">ผู้ร้องขอยื่นเรื่องแล้ว อยู่ระหว่างรอหัวหน้าแผนกตรวจสอบและลงนาม (Checked by)</span>
            </div>

            <div className="p-3 bg-sky-50/60 border border-sky-200 rounded-xl flex items-center justify-between gap-3">
              <span className="font-bold text-indigo-700 shrink-0">2. รอ DCC ตรวจสอบ</span>
              <span className="text-slate-600">เจ้าหน้าที่ DCC กำลังตรวจทาน Checklist หมายเลขเอกสารและ Revision</span>
            </div>

            <div className="p-3 bg-sky-50/60 border border-sky-200 rounded-xl flex items-center justify-between gap-3">
              <span className="font-bold text-sky-700 shrink-0">3. รอ QMR อนุมัติขั้นสุดท้าย</span>
              <span className="text-slate-600">ผ่าน DCC เรียบร้อย รอตัวแทนฝ่ายบริหาร QMR ลงนามประกาศใช้</span>
            </div>

            <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl flex items-center justify-between gap-3">
              <span className="font-bold text-emerald-700 shrink-0">4. เอกสารประกาศใช้สมบูรณ์</span>
              <span className="text-slate-600">อนุมัติเสร็จสมบูรณ์ พร้อมแจกจ่ายและคำนวณวันบังคับใช้ (Effective Date) แล้ว</span>
            </div>

            <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl flex items-center justify-between gap-3">
              <span className="font-bold text-rose-700 shrink-0">ส่งกลับแก้ไข / ไม่อนุมัติ</span>
              <span className="text-slate-600">ผู้ตรวจระบุความเห็นตีกลับ สามารถกดแก้ไขแบบฟอร์มเดิมแล้วยื่นส่งใหม่ได้</span>
            </div>
          </div>
        </div>
      ),
      contentJp: (
        <div className="space-y-4">
          <p className="text-slate-600 text-xs leading-relaxed">
            申請したDARが現在どの承認段階にあるかは、ダッシュボードおよびマイリクエスト画面で確認できます：
          </p>

          <div className="space-y-2.5 text-xs">
            <div className="p-3 bg-sky-50/60 border border-sky-200 rounded-xl flex items-center justify-between gap-3">
              <span className="font-bold text-amber-700 shrink-0">1. 部門承認待ち</span>
              <span className="text-slate-600">申請書提出済み。部門上長による確認・署名待ちの状態です。</span>
            </div>

            <div className="p-3 bg-sky-50/60 border border-sky-200 rounded-xl flex items-center justify-between gap-3">
              <span className="font-bold text-indigo-700 shrink-0">2. DCC審査待ち</span>
              <span className="text-slate-600">DCC担当者が文書番号・版数およびチェックリストを確認中です。</span>
            </div>

            <div className="p-3 bg-sky-50/60 border border-sky-200 rounded-xl flex items-center justify-between gap-3">
              <span className="font-bold text-sky-700 shrink-0">3. QMR最終決裁待ち</span>
              <span className="text-slate-600">DCC確認完了後、QMR（管理責任者）の最終承認待ちです。</span>
            </div>

            <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl flex items-center justify-between gap-3">
              <span className="font-bold text-emerald-700 shrink-0">4. 承認・発効済</span>
              <span className="text-slate-600">正式承認され、配布および発効日管理が開始されました。</span>
            </div>
          </div>
        </div>
      )
    }
  ];

  return (
    <div className="w-full max-w-2xl bg-white/95 border border-sky-200 rounded-3xl p-6 shadow-xl shadow-sky-200/50 relative text-slate-800">
      <div className="flex items-center justify-between mb-4 pb-4 border-b border-sky-100">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-sky-100 flex items-center justify-center border border-sky-200 text-sky-600">
            <BookOpen className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm font-extrabold text-slate-900">
              {lang === 'TH' ? 'คู่มือการใช้งานระบบพอร์ทัล' : 'SUMINO ポータル取扱説明書'}
            </h3>
            <p className="text-xs text-slate-500">
              {lang === 'TH'
                ? 'วิธีการเข้าใช้งาน อัปโหลดลายเซ็นดิจิทัล ยื่นใบดำเนินการ ส่งอีเมล และติดตามขั้นตอน'
                : 'ログイン、電子署名、DAR作成、メール通知および進捗確認ガイド'}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onBack}
          className="bg-sky-50 hover:bg-sky-100 text-sky-700 text-xs font-bold py-2 px-3.5 rounded-xl flex items-center gap-1.5 cursor-pointer transition-colors border border-sky-200 whitespace-nowrap shrink-0"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>{lang === 'TH' ? 'กลับหน้าล็อกอิน' : 'ログインへ戻る'}</span>
        </button>
      </div>

      {/* Segmented Step Buttons */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-2 mb-4">
        {steps.map((st) => (
          <button
            key={st.id}
            type="button"
            onClick={() => setActiveStep(st.id)}
            className={`px-3 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 shrink-0 transition-colors cursor-pointer whitespace-nowrap ${
              activeStep === st.id
                ? 'bg-sky-600 text-white shadow-sm'
                : 'bg-sky-50 hover:bg-sky-100 text-slate-600 border border-sky-200'
            }`}
          >
            {React.cloneElement(st.icon as React.ReactElement<{ className?: string }>, {
              className: `w-4 h-4 ${activeStep === st.id ? 'text-white' : 'text-sky-600'}`
            })}
            <span>{lang === 'TH' ? `หัวข้อที่ ${st.id + 1}` : `項目 ${st.id + 1}`}</span>
          </button>
        ))}
      </div>

      {/* Guide Content Display */}
      <motion.div
        key={activeStep}
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.2 }}
        className="bg-white border border-sky-200 rounded-2xl p-5 min-h-[260px]"
      >
        <h4 className="text-slate-900 font-extrabold text-sm flex items-center gap-2 mb-3.5 border-b border-sky-100 pb-2.5">
          {steps[activeStep].icon}
          <span>{lang === 'TH' ? steps[activeStep].titleTh : steps[activeStep].titleJp}</span>
        </h4>

        {lang === 'TH' ? steps[activeStep].contentTh : steps[activeStep].contentJp}
      </motion.div>

      <div className="mt-4 pt-4 border-t border-sky-100 flex justify-between items-center">
        <span className="text-[11px] text-slate-400 font-mono">
          ISO 9001:2015 Digital Control Support Hub
        </span>
        {activeStep < steps.length - 1 ? (
          <button
            type="button"
            onClick={() => setActiveStep(prev => prev + 1)}
            className="text-xs text-sky-600 hover:text-sky-700 font-bold flex items-center gap-1 transition-colors cursor-pointer"
          >
            <span>{lang === 'TH' ? 'อ่านหัวข้อถัดไป' : '次の項目へ'}</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        ) : (
          <button
            type="button"
            onClick={onBack}
            className="text-xs text-emerald-700 hover:text-emerald-800 font-bold flex items-center gap-1 transition-colors cursor-pointer"
          >
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>{lang === 'TH' ? 'เข้าใจคู่มือแล้ว ไปล็อกอินเลย' : '確認完了・ログイン画面へ'}</span>
          </button>
        )}
      </div>
    </div>
  );
}
