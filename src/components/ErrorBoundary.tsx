import React, { Component, ErrorInfo, ReactNode } from 'react';
import { ShieldAlert, RefreshCw } from 'lucide-react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  errorMessage: string;
}

export default class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    errorMessage: '',
  };

  public static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      errorMessage: error.message || 'Unexpected application error',
    };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Uncaught error in ErrorBoundary:', error, errorInfo);
  }

  private handleReload = () => {
    (this as unknown as { setState?: (s: State) => void }).setState?.({ hasError: false, errorMessage: '' });
    window.location.reload();
  };

  public render() {
    if (this.state.hasError) {
      let parsedSummary = this.state.errorMessage;
      try {
        const parsed = JSON.parse(this.state.errorMessage);
        if (parsed && parsed.error) {
          parsedSummary = `Firestore (${parsed.operationType} ${parsed.path || ''}): ${parsed.error}`;
        }
      } catch {
        // Plain text error
      }

      return (
        <div className="min-h-screen bg-sky-50 flex items-center justify-center p-6 font-sans text-slate-800">
          <div className="max-w-lg w-full bg-white border border-sky-200 rounded-3xl p-6 md:p-8 shadow-lg space-y-4">
            <div className="flex items-center gap-3 text-rose-700">
              <div className="w-10 h-10 rounded-2xl bg-rose-50 border border-rose-200 flex items-center justify-center shrink-0">
                <ShieldAlert className="w-5 h-5 text-rose-600" />
              </div>
              <div>
                <h2 className="text-base font-extrabold text-slate-900">
                  เกิดข้อผิดพลาดในการเชื่อมต่อระบบ (System Error)
                </h2>
                <p className="text-xs text-slate-500">
                  กรุณาตรวจสอบสิทธิ์การเข้าถึงหรือลองโหลดหน้าเว็บใหม่อีกครั้ง
                </p>
              </div>
            </div>

            <div className="p-3 bg-sky-50/70 border border-sky-200 rounded-xl text-xs font-mono text-slate-700 break-words">
              {parsedSummary}
            </div>

            <button
              type="button"
              onClick={this.handleReload}
              className="w-full py-2.5 px-4 bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold rounded-xl flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <RefreshCw className="w-4 h-4" />
              <span>โหลดหน้าเว็บใหม่ (Reload)</span>
            </button>
          </div>
        </div>
      );
    }

    return (this as unknown as { props: Props }).props.children;
  }
}
