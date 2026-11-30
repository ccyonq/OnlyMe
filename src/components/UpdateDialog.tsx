import React from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { RefreshCw, X } from 'lucide-react';
import { APP_VERSION } from '../constants';
import type { VersionInfo } from '../types';

interface UpdateDialogProps {
  update: VersionInfo | null;
  isUpdating: boolean;
  onApply: () => void;
  onDismiss: () => void;
}

export const UpdateDialog: React.FC<UpdateDialogProps> = ({
  update,
  isUpdating,
  onApply,
  onDismiss,
}) => {
  return (
    <AnimatePresence>
      {update && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          role="dialog"
          aria-modal="true"
          aria-labelledby="update-dialog-title"
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/75 p-4"
        >
          <motion.div
            initial={{ opacity: 0, y: 16, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.98 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            className="w-full max-w-[400px] overflow-hidden rounded-lg border border-[#3E4042] bg-[#242526] shadow-2xl"
          >
            <div className="flex items-center justify-between gap-3 border-b border-[#3E4042] px-5 py-4">
              <div>
                <h2 id="update-dialog-title" className="font-display text-base font-bold text-[#E4E6EB]">
                  มีเวอร์ชันใหม่พร้อมอัปเดต
                </h2>
                <p className="text-xs text-[#B0B3B8] tabular-nums">
                  v{APP_VERSION} → v{update.version}
                </p>
              </div>

              <button
                type="button"
                onClick={onDismiss}
                disabled={isUpdating}
                aria-label="ปิดหน้าต่างแจ้งเตือนอัปเดต"
                className="flex h-9 w-9 items-center justify-center rounded-full bg-[#3A3B3C] text-[#B0B3B8] transition-colors hover:bg-[#4E4F50] hover:text-[#E4E6EB]"
              >
                <X className="h-4.5 w-4.5" />
              </button>
            </div>

            <div className="p-5">
              {update.notes && (
                <div className="mb-4 rounded-md border border-[#3E4042] bg-[#18191A] px-3.5 py-3 text-xs leading-relaxed text-[#E4E6EB]">
                  <span className="mb-1 block font-semibold text-[#4599FF]">สิ่งใหม่ในเวอร์ชันนี้</span>
                  <p className="text-[#B0B3B8]">{update.notes}</p>
                </div>
              )}

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={onDismiss}
                  disabled={isUpdating}
                  className="min-h-[42px] flex-1 rounded-md bg-[#3A3B3C] text-sm font-medium text-[#E4E6EB] transition-colors hover:bg-[#4E4F50]"
                >
                  ภายหลัง
                </button>
                <button
                  type="button"
                  onClick={onApply}
                  disabled={isUpdating}
                  className="inline-flex min-h-[42px] flex-[1.4] items-center justify-center gap-2 rounded-md bg-[#2374E1] text-sm font-semibold text-white transition-colors hover:bg-[#1B66C9] disabled:opacity-70"
                >
                  <RefreshCw
                    className={`h-4 w-4 ${isUpdating ? 'animate-spin' : ''}`}
                    aria-hidden="true"
                  />
                  <span>{isUpdating ? 'กำลังอัปเดต...' : 'อัปเดตเลย'}</span>
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
