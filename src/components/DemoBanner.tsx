import React from 'react';
import { Info, X } from 'lucide-react';
import { DEMO_PIN } from '../constants';

interface DemoBannerProps {
  visible: boolean;
  onDismiss: () => void;
}

export const DemoBanner: React.FC<DemoBannerProps> = ({ visible, onDismiss }) => {
  if (!visible) return null;

  return (
    <div
      role="status"
      className="mb-4 flex items-center justify-between gap-3 rounded-2xl border border-[#ffd6a5]/20 bg-[#ffd6a5]/[0.07] px-3.5 py-2.5 text-xs text-[#fde4c8] backdrop-blur-md"
    >
      <div className="flex items-center gap-2.5 min-w-0">
        <Info className="h-4 w-4 shrink-0 text-[#ffd6a5]" aria-hidden="true" />
        <p className="leading-relaxed">
          <span className="font-semibold text-[#ffe8cc]">โหมดทดลองใช้ (Local Demo)</span>
          <span className="mx-1.5 text-white/30">·</span>
          <span className="text-[#e7d7c5]">
            รหัสผู้ดูแลคือ <strong className="font-semibold tabular-nums text-white">{DEMO_PIN}</strong>
          </span>
        </p>
      </div>
      <button
        type="button"
        onClick={onDismiss}
        aria-label="ปิดแถบแจ้งเตือนโหมดทดลอง"
        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl text-[#fde4c8]/70 transition-colors hover:bg-white/10 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ffd6a5]"
      >
        <X className="h-4 w-4" />
      </button>
    </div>
  );
};
