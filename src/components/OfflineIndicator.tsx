import React from 'react';
import { WifiOff } from 'lucide-react';
import { useOnlineStatus } from '../hooks/useOnlineStatus';

export const OfflineIndicator: React.FC = () => {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-4 left-1/2 z-50 flex -translate-x-1/2 items-center gap-2 rounded-2xl border border-[#ffb5a7]/30 bg-[#18141e]/95 px-4 py-2.5 text-xs font-medium text-[#ffd6ce] shadow-xl backdrop-blur-md whitespace-nowrap"
    >
      <WifiOff className="h-3.5 w-3.5 shrink-0 text-[#ffb5a7]" aria-hidden="true" />
      <span>โหมดออฟไลน์ — แสดงข้อมูลล่าสุดที่บันทึกไว้</span>
    </div>
  );
};
