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
        <div className="flex min-h-dvh items-center justify-center bg-[#18191A] px-4 py-8 text-[#E4E6EB]">
          <div className="w-full max-w-[400px] rounded-lg border border-[#3E4042] bg-[#242526] p-6 text-center">
            <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-[#3A3B3C] text-[#F3425F]">
              <AlertTriangle className="h-6 w-6" aria-hidden="true" />
            </div>
            <h1 className="font-display text-lg font-bold text-[#E4E6EB]">
              เกิดข้อผิดพลาดในการเชื่อมต่อ
            </h1>
            <p className="mt-2 text-xs leading-relaxed text-[#B0B3B8]">
              ไม่สามารถโหลดข้อมูลบางส่วนได้ในขณะนี้ กรุณาลองรีเฟรชหน้าใหม่อีกครั้ง
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-5 inline-flex min-h-[42px] w-full items-center justify-center gap-2 rounded-md bg-[#2374E1] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#1B66C9]"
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
