import React from 'react';
import { AlertTriangle, RefreshCw } from 'lucide-react';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error?.message || 'เกิดข้อผิดพลาดที่ไม่คาดคิด',
    };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo): void {
    console.error('OnlyMe ErrorBoundary:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="onlyme-ambient-bg flex min-h-dvh items-center justify-center px-4 py-8 text-[#eef1f8]">
          <div className="glass-surface w-full max-w-[380px] rounded-3xl p-6 text-center">
            <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#ffb5a7]/15 text-[#ffb5a7]">
              <AlertTriangle className="h-6 w-6" aria-hidden="true" />
            </div>
            <h1 className="font-display text-lg font-semibold text-white">
              เกิดข้อผิดพลาดในการเชื่อมต่อ
            </h1>
            <p className="mt-2 text-xs leading-relaxed text-[#9aa4bd]">
              ไม่สามารถโหลดข้อมูลบางส่วนได้ในขณะนี้ กรุณาลองรีเฟรชหน้าใหม่อีกครั้ง
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-5 inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-2xl bg-[#a7d8ff]/20 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#a7d8ff]/30"
            >
              <RefreshCw className="h-4 w-4" aria-hidden="true" />
              <span>โหลดหน้าใหม่</span>
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
