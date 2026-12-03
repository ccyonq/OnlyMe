import React from 'react';
import { RefreshCw } from 'lucide-react';
import { APP_VERSION } from '../constants';

interface FooterProps {
  isFirebaseMode: boolean;
  isCheckingUpdate: boolean;
  updateMessage: string | null;
  onCheckUpdate: () => void;
}

export const Footer: React.FC<FooterProps> = ({
  isFirebaseMode,
  isCheckingUpdate,
  updateMessage,
  onCheckUpdate,
}) => {
  return (
    <footer className="mt-6 pb-8 pt-2 text-center">
      {updateMessage && (
        <p
          role="status"
          aria-live="polite"
          className="mb-3 inline-block rounded-2xl border border-white/10 bg-white/[0.05] px-3.5 py-1.5 text-xs text-[#d6def0]"
        >
          {updateMessage}
        </p>
      )}

      <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-2 text-xs text-[#7b86a1]">
        <span className="tabular-nums whitespace-nowrap">OnlyMe v{APP_VERSION}</span>
        <span aria-hidden="true" className="text-white/20">
          ·
        </span>
        <span className="whitespace-nowrap">
          {isFirebaseMode ? 'ซิงก์ออนไลน์' : 'โหมดทดลองใช้'}
        </span>
        <span aria-hidden="true" className="text-white/20">
          ·
        </span>
        <button
          type="button"
          onClick={onCheckUpdate}
          disabled={isCheckingUpdate}
          className="inline-flex min-h-[36px] items-center gap-1.5 font-medium text-[#a7d8ff]/90 whitespace-nowrap transition-colors hover:text-[#d6eeff] disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#a7d8ff]"
        >
          <RefreshCw
            className={`h-3 w-3 shrink-0 ${isCheckingUpdate ? 'animate-spin' : ''}`}
            aria-hidden="true"
          />
          <span>{isCheckingUpdate ? 'กำลังตรวจสอบ...' : 'ตรวจสอบอัปเดต'}</span>
        </button>
      </div>
    </footer>
  );
};
