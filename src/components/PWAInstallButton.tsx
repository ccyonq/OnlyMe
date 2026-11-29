import React, { useState } from 'react';
import { Download, Share, PlusSquare, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

export const PWAInstallButton: React.FC = () => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={install}
        className="inline-flex min-h-[44px] items-center gap-1.5 rounded-2xl border border-[#a7d8ff]/25 bg-[#a7d8ff]/12 px-3.5 py-2 text-xs font-medium text-[#d6eeff] whitespace-nowrap shrink-0 transition-all duration-150 hover:bg-[#a7d8ff]/20 active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#a7d8ff]"
      >
        <Download className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        <span>ติดตั้งแอป</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          className="inline-flex min-h-[44px] items-center gap-1.5 rounded-2xl border border-white/10 bg-white/[0.05] px-3 py-2 text-xs font-medium text-[#d7def0] whitespace-nowrap shrink-0 transition-colors hover:bg-white/[0.09] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#d5c6ff]"
        >
          <Download className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>ติดตั้งบน iOS</span>
        </button>

        {showIOSGuide && (
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="ios-install-title"
            className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/65 p-4 backdrop-blur-sm"
            onClick={() => setShowIOSGuide(false)}
          >
            <div
              className="glass-surface w-full max-w-[390px] rounded-3xl p-6 text-[#eef1f8]"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between gap-3">
                <h3 id="ios-install-title" className="font-display text-lg font-semibold text-white">
                  ติดตั้ง OnlyMe บนหน้าจอโฮม
                </h3>
                <button
                  type="button"
                  onClick={() => setShowIOSGuide(false)}
                  aria-label="ปิดหน้าต่างแนะนำ"
                  className="flex h-10 w-10 items-center justify-center rounded-xl text-white/60 transition-colors hover:bg-white/10 hover:text-white"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="mt-4 space-y-3 text-sm text-[#c7d0e4]">
                <div className="flex items-start gap-3 rounded-2xl bg-white/[0.04] p-3.5">
                  <Share className="mt-0.5 h-4 w-4 shrink-0 text-[#a7d8ff]" aria-hidden="true" />
                  <p>
                    1. แตะปุ่ม <strong className="font-semibold text-white">แชร์ (Share)</strong> ที่แถบด้านล่างของ Safari
                  </p>
                </div>
                <div className="flex items-start gap-3 rounded-2xl bg-white/[0.04] p-3.5">
                  <PlusSquare className="mt-0.5 h-4 w-4 shrink-0 text-[#a8e6cf]" aria-hidden="true" />
                  <p>
                    2. เลื่อนลงแล้วเลือก <strong className="font-semibold text-white">เพิ่มไปยังหน้าจอโฮม (Add to Home Screen)</strong>
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="mt-5 min-h-[44px] w-full rounded-2xl bg-white/10 py-2.5 text-sm font-medium text-white transition-colors hover:bg-white/15"
              >
                เข้าใจแล้ว
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
};
