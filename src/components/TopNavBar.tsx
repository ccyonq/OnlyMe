import React from 'react';
import { Lock, ShieldCheck } from 'lucide-react';

export type NavSection = 'feed' | 'timeline' | 'about';

interface TopNavBarProps {
  activeSection: NavSection;
  isAdmin: boolean;
  onNavigate: (section: NavSection) => void;
  onAuthAction: () => void;
}

const NAV_ITEMS: ReadonlyArray<{ id: NavSection; label: string }> = [
  { id: 'feed', label: 'หน้าหลัก' },
  { id: 'timeline', label: 'ไทม์ไลน์' },
  { id: 'about', label: 'ข้อมูลส่วนตัว' },
];

export const TopNavBar: React.FC<TopNavBarProps> = ({
  activeSection,
  isAdmin,
  onNavigate,
  onAuthAction,
}) => {
  return (
    <header className="sticky top-0 z-30 h-14 w-full border-b border-[#3E4042] bg-[#242526]">
      <div className="mx-auto flex h-full max-w-[1160px] items-center justify-between gap-8 px-4 sm:px-6">
        {/* Zone 1: Single-line Brand Wordmark */}
        <a
          href="#top"
          onClick={(e) => {
            e.preventDefault();
            onNavigate('feed');
          }}
          className="font-display text-xl font-bold tracking-tight text-[#E4E6EB] whitespace-nowrap shrink-0 transition-colors hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4599FF]"
        >
          OnlyMe
        </a>

        {/* Zone 2: Centered Facebook-style Navigation Tabs */}
        <nav
          aria-label="เมนูหลัก"
          className="hidden h-full md:flex items-center gap-2"
        >
          {NAV_ITEMS.map((item) => {
            const active = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                className={`relative flex h-full items-center px-6 text-sm font-medium whitespace-nowrap shrink-0 transition-colors focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#4599FF] ${
                  active
                    ? 'text-[#4599FF]'
                    : 'text-[#B0B3B8] hover:bg-[#3A3B3C]/60 hover:text-[#E4E6EB]'
                }`}
              >
                <span>{item.label}</span>
                {active && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 bottom-0 h-[3px] rounded-t-sm bg-[#2374E1]"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Single Primary Action */}
        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onAuthAction}
            className={`inline-flex min-h-[38px] items-center gap-2 rounded-md px-3.5 py-2 text-sm font-medium whitespace-nowrap shrink-0 transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4599FF] ${
              isAdmin
                ? 'bg-[#2374E1]/20 text-[#4599FF] hover:bg-[#2374E1]/30'
                : 'bg-[#3A3B3C] text-[#E4E6EB] hover:bg-[#4E4F50]'
            }`}
          >
            {isAdmin ? (
              <ShieldCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
            ) : (
              <Lock className="h-4 w-4 shrink-0" aria-hidden="true" />
            )}
            <span>{isAdmin ? 'ผู้ดูแลระบบ' : 'เข้าสู่ระบบผู้ดูแล'}</span>
          </button>
        </div>
      </div>
    </header>
  );
};
