import React from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { RefreshCw, Sparkles, X } from 'lucide-react';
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
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
        >
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.98 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className="glass-surface w-full max-w-[380px] rounded-3xl border-[#a8e6cf]/25 p-6"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#a8e6cf]/16 text-[#a8e6cf]">
                  <Sparkles className="h-5 w-5" aria-hidden="true" />
                </div>
                <div>
                  <h2 id="update-dialog-title" className="font-display text-base font-semibold text-white">
                    มีเวอร์ชันใหม่! อัปเดตเลย
                  </h2>
                  <p className="text-xs text-[#98a3bd] tabular-nums">
                    v{APP_VERSION} → v{update.version}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={onDismiss}
                disabled={isUpdating}
                aria-label="ปิดหน้าต่างแจ้งเตือนอัปเดต"
                className="flex h-9 w-9 items-center justify-center rounded-xl text-[#8d98b3] hover:bg-white/10 hover:text-white"
              >
                <X className="h-4.5 w-4.5" />
              </button>
            </div>

            {update.notes && (
              <div className="mt-4 rounded-2xl bg-white/[0.04] px-4 py-3 text-xs leading-relaxed text-[#d4dced]">
                <span className="mb-1 block font-medium text-[#a8e6cf]">สิ่งใหม่ในเวอร์ชันนี้</span>
                <p>{update.notes}</p>
              </div>
            )}

            <div className="mt-5 flex gap-2.5">
              <button
                type="button"
                onClick={onDismiss}
                disabled={isUpdating}
                className="min-h-[46px] flex-1 rounded-2xl border border-white/10 bg-white/[0.04] text-sm font-medium text-[#c5cee3] transition-colors hover:bg-white/[0.09]"
              >
                ภายหลัง
              </button>
              <button
                type="button"
                onClick={onApply}
                disabled={isUpdating}
                className="inline-flex min-h-[46px] flex-[1.5] items-center justify-center gap-2 rounded-2xl bg-[#a8e6cf] font-display text-sm font-semibold text-[#0d151b] transition-opacity hover:opacity-95 disabled:opacity-70"
              >
                <RefreshCw
                  className={`h-4 w-4 ${isUpdating ? 'animate-spin' : ''}`}
                  aria-hidden="true"
                />
                <span>{isUpdating ? 'กำลังอัปเดต...' : 'อัปเดตเลย'}</span>
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
