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
      className="fixed bottom-4 left-4 z-50 flex items-center gap-2 rounded-md border border-[#3E4042] bg-[#242526] px-4 py-2.5 text-xs font-medium text-[#E4E6EB] shadow-xl whitespace-nowrap"
    >
      <WifiOff className="h-3.5 w-3.5 shrink-0 text-[#F3425F]" aria-hidden="true" />
      <span>โหมดออฟไลน์ · แสดงข้อมูลล่าสุดที่บันทึกไว้</span>
    </div>
  );
};
