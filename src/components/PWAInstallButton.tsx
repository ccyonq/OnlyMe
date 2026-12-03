import React, { useState } from 'react';
import { Download, PlusSquare, Share, X } from 'lucide-react';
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
        className="inline-flex min-h-[40px] items-center gap-1.5 rounded-md bg-[#3A3B3C] px-3.5 py-2 text-sm font-medium text-[#E4E6EB] whitespace-nowrap shrink-0 transition-colors hover:bg-[#4E4F50] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4599FF]"
      >
        <Download className="h-4 w-4 shrink-0" aria-hidden="true" />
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
          className="inline-flex min-h-[40px] items-center gap-1.5 rounded-md bg-[#3A3B3C] px-3.5 py-2 text-sm font-medium text-[#E4E6EB] whitespace-nowrap shrink-0 transition-colors hover:bg-[#4E4F50] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4599FF]"
        >
          <Download className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>ติดตั้งบน iOS</span>
        </button>

        {showIOSGuide && (
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="ios-install-title"
            className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/75 p-4"
            onClick={() => setShowIOSGuide(false)}
          >
            <div
              className="w-full max-w-[400px] overflow-hidden rounded-lg border border-[#3E4042] bg-[#242526] text-[#E4E6EB] shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between gap-3 border-b border-[#3E4042] px-5 py-4">
                <h3 id="ios-install-title" className="font-display text-base font-bold text-[#E4E6EB]">
                  ติดตั้ง OnlyMe บนหน้าจอโฮม
                </h3>
                <button
                  type="button"
                  onClick={() => setShowIOSGuide(false)}
                  aria-label="ปิดหน้าต่างแนะนำ"
                  className="flex h-9 w-9 items-center justify-center rounded-full bg-[#3A3B3C] text-[#B0B3B8] transition-colors hover:bg-[#4E4F50] hover:text-white"
                >
                  <X className="h-4.5 w-4.5" />
                </button>
              </div>

              <div className="space-y-3 p-5 text-sm text-[#B0B3B8]">
                <div className="flex items-start gap-3">
                  <Share className="mt-0.5 h-4 w-4 shrink-0 text-[#4599FF]" aria-hidden="true" />
                  <p>
                    1. แตะปุ่ม <strong className="font-semibold text-[#E4E6EB]">แชร์ (Share)</strong> ที่แถบด้านล่างของ Safari
                  </p>
                </div>
                <div className="flex items-start gap-3 border-t border-[#3E4042] pt-3">
                  <PlusSquare className="mt-0.5 h-4 w-4 shrink-0 text-[#45BD62]" aria-hidden="true" />
                  <p>
                    2. เลื่อนลงแล้วเลือก <strong className="font-semibold text-[#E4E6EB]">เพิ่มไปยังหน้าจอโฮม (Add to Home Screen)</strong>
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setShowIOSGuide(false)}
                  className="mt-3 min-h-[42px] w-full rounded-md bg-[#2374E1] py-2 text-sm font-semibold text-white transition-colors hover:bg-[#1B66C9]"
                >
                  เข้าใจแล้ว
                </button>
              </div>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
};
