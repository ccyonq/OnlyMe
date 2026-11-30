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
      className="border-b border-[#3E4042] bg-[#1F242D] px-4 py-2 text-xs text-[#D0D8E8]"
    >
      <div className="mx-auto flex max-w-[980px] items-center justify-between gap-3">
        <div className="flex items-center gap-2 min-w-0">
          <Info className="h-4 w-4 shrink-0 text-[#4599FF]" aria-hidden="true" />
          <p className="truncate">
            <span className="font-semibold text-[#E4E6EB]">โหมดทดลองใช้</span>
            <span className="mx-1.5 text-[#8A8D91]">·</span>
            <span>
              รหัสผู้ดูแลคือ <strong className="font-semibold tabular-nums text-white">{DEMO_PIN}</strong>
            </span>
          </p>
        </div>

        <button
          type="button"
          onClick={onDismiss}
          aria-label="ปิดแถบแจ้งเตือนโหมดทดลอง"
          className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[#B0B3B8] transition-colors hover:bg-[#3A3B3C] hover:text-white"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
};
