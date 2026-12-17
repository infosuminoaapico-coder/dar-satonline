import React, { useRef, useState, useEffect } from 'react';
import { Square, Check, Trash2, Edit2, CheckCircle, Upload } from 'lucide-react';

interface SignaturePadProps {
  onSave: (dataUrl: string) => void;
  lang: 'TH' | 'JP' | 'EN';
  translations: any;
  defaultName?: string;
  savedProfileSignature?: string;
}

export default function SignaturePad({ onSave, lang, translations, defaultName = "", savedProfileSignature }: SignaturePadProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [typedName, setTypedName] = useState(defaultName);
  const [signatureMode, setSignatureMode] = useState<'draw' | 'type' | 'upload'>('draw');
  const [savedPreview, setSavedPreview] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Clear signature canvas
  const handleClear = () => {
    const canvas = canvasRef.current;
    if (canvas) {
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        // Draw grid helper lines
        drawGridLines(canvas, ctx);
      }
    }
    setSavedPreview(null);
  };

  const drawGridLines = (canvas: HTMLCanvasElement, ctx: CanvasRenderingContext2D) => {
    ctx.strokeStyle = '#e2e8f0';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.setLineDash([4, 4]);
    ctx.moveTo(10, canvas.height / 2);
    ctx.lineTo(canvas.width - 10, canvas.height / 2);
    ctx.stroke();
    ctx.closePath();
    ctx.setLineDash([]);
  };

  useEffect(() => {
    if (signatureMode === 'draw') {
      const canvas = canvasRef.current;
      if (canvas) {
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.lineCap = 'round';
          ctx.lineJoin = 'round';
          ctx.lineWidth = 2.5;
          ctx.strokeStyle = '#0f172a'; // Deep slate ink
          handleClear();
        }
      }
    }
  }, [signatureMode]);

  const startDrawing = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    setIsDrawing(true);
    const rect = canvas.getBoundingClientRect();
    const x = ('touches' in e) ? e.touches[0].clientX - rect.left : e.clientX - rect.left;
    const y = ('touches' in e) ? e.touches[0].clientY - rect.top : e.clientY - rect.top;

    ctx.beginPath();
    ctx.moveTo(x, y);
  };

  const draw = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    if (!isDrawing) return;
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    const x = ('touches' in e) ? e.touches[0].clientX - rect.left : e.clientX - rect.left;
    const y = ('touches' in e) ? e.touches[0].clientY - rect.top : e.clientY - rect.top;

    ctx.lineTo(x, y);
    ctx.stroke();
  };

  const stopDrawing = () => {
    setIsDrawing(false);
  };

  // Convert typed text into dataUrl sign
  const handleSaveTypeSignature = () => {
    const canvas = document.createElement('canvas');
    canvas.width = 400;
    canvas.height = 150;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.font = 'bold 24px Georgia, "Playfair Display", Times';
      ctx.fillStyle = '#0f172a'; // Deep navy blue
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(typedName || 'SUMINO QMS', canvas.width / 2, canvas.height / 2);
      
      // Decorative bottom accent line
      ctx.strokeStyle = '#cbd5e1';
      ctx.beginPath();
      ctx.moveTo(100, canvas.height - 40);
      ctx.lineTo(300, canvas.height - 40);
      ctx.stroke();

      const val = canvas.toDataURL();
      setSavedPreview(val);
      onSave(val);
    }
  };

  const handleSaveDrawSignature = () => {
    const canvas = canvasRef.current;
    if (canvas) {
      const dataUrl = canvas.toDataURL();
      setSavedPreview(dataUrl);
      onSave(dataUrl);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files[0]) {
      const file = files[0];
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result) {
          const res = event.target.result as string;
          setSavedPreview(res);
          onSave(res);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm space-y-4">
      <div className="flex border-b border-slate-100 pb-2 justify-between items-center">
        <label className="text-sm font-semibold text-slate-800 flex items-center gap-2">
          <Edit2 className="w-4 h-4 text-blue-600" />
          {translations[lang].digitalSignature}
        </label>
        <div className="flex bg-slate-100 rounded-lg p-0.5 text-xs">
          <button
            type="button"
            className={`px-3 py-1 rounded-md transition-all ${signatureMode === 'draw' ? 'bg-white text-slate-900 shadow-sm font-medium' : 'text-slate-500'}`}
            onClick={() => setSignatureMode('draw')}
          >
            {lang === 'TH' ? 'วาด' : lang === 'JP' ? '手書き' : 'Draw'}
          </button>
          <button
            type="button"
            className={`px-3 py-1 rounded-md transition-all ${signatureMode === 'type' ? 'bg-white text-slate-900 shadow-sm font-medium' : 'text-slate-500'}`}
            onClick={() => setSignatureMode('type')}
          >
            {lang === 'TH' ? 'พิมพ์ตัวอักษร' : lang === 'JP' ? 'テキスト' : 'Type'}
          </button>
          <button
            type="button"
            className={`px-3 py-1 rounded-md transition-all ${signatureMode === 'upload' ? 'bg-white text-slate-900 shadow-sm font-medium' : 'text-slate-500'}`}
            onClick={() => setSignatureMode('upload')}
          >
            {lang === 'TH' ? 'อัปโหลดภาพ' : lang === 'JP' ? '画像UP' : 'Upload'}
          </button>
        </div>
      </div>

      {savedProfileSignature && (
        <div className="p-2.5 bg-sky-50 border border-sky-200 rounded-xl flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <img
              src={savedProfileSignature}
              alt="Saved Profile Signature"
              className="h-9 max-w-[110px] object-contain bg-white border border-sky-200 rounded px-1.5 py-0.5 shrink-0"
            />
            <div className="text-[11px] text-sky-900 leading-tight">
              <div className="font-bold">
                {lang === 'TH' ? 'พบลายเซ็นดิจิทัลที่บันทึกไว้แล้ว' : lang === 'JP' ? '保存済みの電子署名があります' : 'Saved digital signature available'}
              </div>
              <div className="text-[10px] text-sky-700">
                {lang === 'TH' ? 'กดเพื่อนำมาใส่โดยไม่ต้องอัปโหลดใหม่' : 'Click to auto-insert'}
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              setSavedPreview(savedProfileSignature);
              onSave(savedProfileSignature);
            }}
            className="px-3 py-1.5 bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold rounded-lg whitespace-nowrap shrink-0 cursor-pointer"
          >
            {lang === 'TH' ? 'ใช้ลายเซ็นที่บันทึกไว้' : lang === 'JP' ? '保存済み署名を使用' : 'Use Saved'}
          </button>
        </div>
      )}

      {signatureMode === 'draw' && (
        <div className="space-y-2">
          <p className="text-xs text-slate-500">
            {lang === 'TH' ? 'ใช้นิ้วหรือเมาส์วาดลายมือชื่อคุณในกรอบสีครีมนี้' : lang === 'JP' ? '以下のクリーム色の枠内に指やマウスで署名してください' : 'Use your finger or mouse to sign in the beige frame'}
          </p>
          <div className="relative border border-slate-300 rounded-lg overflow-hidden bg-amber-50/20">
            <canvas
              id="canvas-signature"
              ref={canvasRef}
              width={400}
              height={150}
              className="w-full max-w-full h-[150px] cursor-crosshair touch-none"
              onMouseDown={startDrawing}
              onMouseMove={draw}
              onMouseUp={stopDrawing}
              onMouseLeave={stopDrawing}
              onTouchStart={startDrawing}
              onTouchMove={draw}
              onTouchEnd={stopDrawing}
            />
          </div>
          <div className="flex gap-2 justify-end">
            <button
              type="button"
              onClick={handleClear}
              className="px-3 py-1.5 text-xs text-rose-600 hover:bg-rose-50 rounded-lg flex items-center gap-1 border border-rose-200 transition-colors"
            >
              <Trash2 className="w-3.5 h-3.5" />
              {translations[lang].clearSign}
            </button>
            <button
              type="button"
              onClick={handleSaveDrawSignature}
              className="px-3 py-1.5 text-xs bg-slate-800 text-white hover:bg-slate-900 rounded-lg flex items-center gap-1 transition-colors"
            >
              <Check className="w-3.5 h-3.5" />
              {translations[lang].saveSign}
            </button>
          </div>
        </div>
      )}

      {signatureMode === 'type' && (
        <div className="space-y-3">
          <p className="text-xs text-slate-500">
            {lang === 'TH' ? 'ระบุชื่อตัวสะกดเพื่อแปลงเป็นลายเซ็นฟอนต์หรูหรา' : lang === 'JP' ? 'アルファベットまたは氏名を入力して、筆記体の署名を作成します' : 'Enter spell name to turn into classic script signature'}
          </p>
          <input
            type="text"
            id="typed-signature-input"
            value={typedName}
            onChange={(e) => setTypedName(e.target.value)}
            className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-600"
            placeholder="e.g. John Sumino"
          />
          <div className="p-4 bg-slate-50 border border-slate-200 rounded-lg flex items-center justify-center font-serif text-2xl italic tracking-wide text-slate-800 min-h-[80px]">
            {typedName || 'Sumino Aapico'}
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              disabled={!typedName}
              onClick={handleSaveTypeSignature}
              className="px-3 py-1.5 text-xs bg-indigo-600 text-white disabled:opacity-50 hover:bg-indigo-700 rounded-lg flex items-center gap-1 transition-colors"
            >
              <Check className="w-3.5 h-3.5" />
              {translations[lang].saveSign}
            </button>
          </div>
        </div>
      )}

      {signatureMode === 'upload' && (
        <div className="space-y-2">
          <p className="text-xs text-slate-500">
            {lang === 'TH' ? 'เลือกอัปโหลดไฟล์รูปภาพลายเซ็นของคุณที่มีพื้นหลังเป็นโปร่งใสหรือสีขาว' : lang === 'JP' ? '背景が透明または白の署名画像をドロップまたは選択してください' : 'Upload signature image with transparent/white background'}
          </p>
          <div 
            onClick={() => fileInputRef.current?.click()}
            className="border-2 border-dashed border-slate-300 hover:border-slate-400 bg-slate-50 hover:bg-slate-100 transition-colors p-6 rounded-lg text-center cursor-pointer flex flex-col items-center justify-center gap-2"
          >
            <Upload className="w-8 h-8 text-slate-400" />
            <span className="text-xs text-slate-600 font-medium">
              {lang === 'TH' ? 'คลิกเพื่อเลือกไฟล์ (PNG, JPG)' : lang === 'JP' ? '画像を選択してください (PNG, JPG)' : 'Browse file (PNG, JPG)'}
            </span>
            <input 
              type="file" 
              ref={fileInputRef}
              onChange={handleFileUpload}
              className="hidden" 
              accept="image/*" 
            />
          </div>
        </div>
      )}

      {savedPreview && (
        <div className="mt-3 p-3 bg-green-50/50 border border-green-200 rounded-lg">
          <div className="flex items-center gap-2 mb-2 text-xs text-green-700 font-semibold">
            <CheckCircle className="w-4 h-4" />
            {lang === 'TH' ? 'ได้บันทึกลายเซ็นเพื่อพร้อมแทรกลงในฟอร์มแล้ว!' : lang === 'JP' ? '署名が保存されました！' : 'Signature saved and locked!'}
          </div>
          <img 
            src={savedPreview} 
            alt="Signature Locked Preview" 
            className="h-10 object-contain mx-auto bg-white border border-slate-100 rounded p-0.5" 
          />
        </div>
      )}
    </div>
  );
}
