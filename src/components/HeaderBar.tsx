import React, { useState } from 'react';
import { Lock, ShieldCheck, Moon } from 'lucide-react';
import { PWAInstallButton } from './PWAInstallButton';

interface HeaderBarProps {
  isAdmin: boolean;
  onOpenAuth: () => void;
}

const AVATAR_SRC = './src/assets/images/onlyme_avatar_1795914599182.jpg';

export const HeaderBar: React.FC<HeaderBarProps> = ({ isAdmin, onOpenAuth }) => {
  const [imgError, setImgError] = useState(false);

  return (
    <header className="mb-5 flex items-center justify-between gap-3 pt-1">
      <div className="flex items-center gap-3.5 min-w-0">
        <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-2xl border border-white/12 bg-[#141829] shadow-sm">
          {!imgError ? (
            <img
              src={AVATAR_SRC}
              alt="ภาพโปรไฟล์ OnlyMe"
              loading="eager"
              decoding="async"
              referrerPolicy="no-referrer"
              onError={() => setImgError(true)}
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#ffb5a7]/25 via-[#d5c6ff]/20 to-[#a8e6cf]/25">
              <Moon className="h-5 w-5 text-[#fcd5ce]" aria-hidden="true" />
            </div>
          )}
        </div>

        <div className="min-w-0">
          <h1 className="font-display text-xl font-semibold tracking-tight text-white leading-tight truncate">
            OnlyMe
          </h1>
          <p className="text-xs text-[#9aa4bd] truncate">สถานะของฉัน</p>
        </div>
      </div>

      <div className="flex items-center gap-2 shrink-0">
        <PWAInstallButton />

        <button
          type="button"
          onClick={onOpenAuth}
          aria-label={isAdmin ? 'กำลังอยู่ในโหมดผู้ดูแลระบบ' : 'เข้าสู่ระบบผู้ดูแล'}
          title={isAdmin ? 'โหมดผู้ดูแลระบบทำงานอยู่' : 'เข้าสู่ระบบผู้ดูแล'}
          className={`flex min-h-[44px] min-w-[44px] items-center justify-center rounded-2xl border transition-all duration-150 active:scale-[0.95] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#d5c6ff] ${
            isAdmin
              ? 'border-[#a8e6cf]/35 bg-[#a8e6cf]/14 text-[#b8f0db] hover:bg-[#a8e6cf]/20'
              : 'border-white/[0.08] bg-white/[0.04] text-[#9aa4bd] hover:bg-white/[0.08] hover:text-white'
          }`}
        >
          {isAdmin ? (
            <ShieldCheck className="h-4.5 w-4.5" aria-hidden="true" />
          ) : (
            <Lock className="h-4 w-4" aria-hidden="true" />
          )}
        </button>
      </div>
    </header>
  );
};
