import React, { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Heart, LogOut, PenSquare } from 'lucide-react';
import { FEED_FILTER_TABS, PROFILE_COVER_SRC } from '../constants';
import type { FeedFilter, StatusDoc } from '../types';
import { formatRelativeThaiTime } from '../utils/statusMath';
import { Avatar } from './Avatar';
import { PWAInstallButton } from './PWAInstallButton';

interface ProfileHeaderProps {
  status: StatusDoc;
  now: number;
  isAdmin: boolean;
  activeFilter: FeedFilter;
  onFilterChange: (filter: FeedFilter) => void;
  onBoost: () => Promise<void> | void;
  onJumpToComposer: () => void;
  onLogout: () => void;
}

interface FloatingHeart {
  id: number;
  xOffset: number;
}

export const ProfileHeader: React.FC<ProfileHeaderProps> = ({
  status,
  now,
  isAdmin,
  activeFilter,
  onFilterChange,
  onBoost,
  onJumpToComposer,
  onLogout,
}) => {
  const [coverError, setCoverError] = useState(false);
  const [hearts, setHearts] = useState<FloatingHeart[]>([]);
  const [justBoosted, setJustBoosted] = useState(false);

  const relativeTime = formatRelativeThaiTime(status.statusUpdatedAt, now);

  const handleBoostClick = async () => {
    const id = Date.now() + Math.random();
    const xOffset = Math.round((Math.random() - 0.5) * 48);
    setHearts((prev) => [...prev.slice(-5), { id, xOffset }]);
    setJustBoosted(true);

    window.setTimeout(() => {
      setHearts((prev) => prev.filter((item) => item.id !== id));
    }, 800);

    window.setTimeout(() => {
      setJustBoosted(false);
    }, 200);

    await onBoost();
  };

  return (
    <section
      id="top"
      aria-label="โปรไฟล์และสถานะหลัก"
      className="w-full border-b border-[#3E4042] bg-[#242526]"
    >
      <div className="mx-auto max-w-[980px]">
        {/* Cover Banner */}
        <div className="relative h-44 sm:h-60 md:h-[296px] w-full overflow-hidden bg-[#1C1D1F] md:rounded-b-lg">
          {!coverError ? (
            <img
              src={PROFILE_COVER_SRC}
              alt="บรรยากาศโต๊ะทำงานยามค่ำคืนของ OnlyMe"
              referrerPolicy="no-referrer"
              onError={() => setCoverError(true)}
              className="h-full w-full object-cover object-center"
            />
          ) : (
            <div className="h-full w-full bg-gradient-to-br from-[#23262B] via-[#1C1E22] to-[#18191A]" />
          )}

          {/* Measured bottom contrast scrim for clean cover-to-profile transition */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#18191A]/75 via-[#18191A]/25 to-transparent"
          />
        </div>

        {/* Profile Identity Row */}
        <div className="px-4 sm:px-6">
          <div className="relative flex flex-col gap-4 pb-4 sm:flex-row sm:items-end sm:justify-between">
            {/* Overlapping Avatar + Name */}
            <div className="flex flex-col items-start gap-3 sm:flex-row sm:items-end sm:gap-5">
              <div className="-mt-14 sm:-mt-16 rounded-full bg-[#242526] p-1">
                <Avatar size="xl" className="ring-2 ring-[#242526]" />
              </div>

              <div className="pb-1 min-w-0">
                <h1 className="font-display text-2xl sm:text-[28px] font-bold tracking-tight text-[#E4E6EB] leading-tight text-balance">
                  OnlyMe
                </h1>
                <p className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-sm text-[#B0B3B8]">
                  <span>สถานะของฉัน</span>
                  <span aria-hidden="true" className="text-[#8A8D91]">
                    ·
                  </span>
                  <span>อัปเดตเมื่อ {relativeTime}</span>
                  <span aria-hidden="true" className="text-[#8A8D91]">
                    ·
                  </span>
                  <span className="tabular-nums text-[#E4E6EB]">
                    {status.dailyBoosts} กำลังใจวันนี้
                  </span>
                </p>
              </div>
            </div>

            {/* Primary Profile Actions */}
            <div className="flex flex-wrap items-center gap-2 sm:pb-1">
              <div className="relative">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 -top-2 flex justify-center overflow-visible"
                >
                  <AnimatePresence>
                    {hearts.map((heart) => (
                      <motion.span
                        key={heart.id}
                        initial={{ opacity: 0.95, y: 6, x: heart.xOffset, scale: 0.75 }}
                        animate={{ opacity: 0, y: -38, x: heart.xOffset * 1.25, scale: 1.15 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.7, ease: 'easeOut' }}
                        className="absolute text-sm select-none text-[#F3425F]"
                      >
                        ❤️
                      </motion.span>
                    ))}
                  </AnimatePresence>
                </div>

                <button
                  type="button"
                  onClick={handleBoostClick}
                  className="inline-flex min-h-[40px] items-center justify-center gap-2 rounded-md bg-[#2374E1] px-4 py-2 text-sm font-semibold text-white whitespace-nowrap shrink-0 transition-colors duration-150 hover:bg-[#1B66C9] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4599FF]"
                >
                  <Heart
                    className={`h-4 w-4 shrink-0 transition-transform duration-150 ${
                      justBoosted ? 'scale-125 fill-white text-white' : 'fill-white/90 text-white'
                    }`}
                    aria-hidden="true"
                  />
                  <span>ส่งกำลังใจ</span>
                  <span className="tabular-nums text-white/90">({status.dailyBoosts})</span>
                </button>
              </div>

              {isAdmin && (
                <>
                  <button
                    type="button"
                    onClick={onJumpToComposer}
                    className="inline-flex min-h-[40px] items-center justify-center gap-2 rounded-md bg-[#3A3B3C] px-3.5 py-2 text-sm font-medium text-[#E4E6EB] whitespace-nowrap shrink-0 transition-colors duration-150 hover:bg-[#4E4F50] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4599FF]"
                  >
                    <PenSquare className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>อัปเดตสถานะ</span>
                  </button>

                  <button
                    type="button"
                    onClick={onLogout}
                    aria-label="ออกจากโหมดผู้ดูแล"
                    title="ออกจากโหมดผู้ดูแล"
                    className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-md bg-[#3A3B3C] px-3 py-2 text-sm font-medium text-[#B0B3B8] whitespace-nowrap shrink-0 transition-colors duration-150 hover:bg-[#4E4F50] hover:text-[#E4E6EB] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4599FF]"
                  >
                    <LogOut className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span className="hidden sm:inline">ออก</span>
                  </button>
                </>
              )}

              <PWAInstallButton />
            </div>
          </div>

          {/* Profile Sub-Navigation Filter Bar */}
          <div className="border-t border-[#3E4042]">
            <div
              role="tablist"
              aria-label="ตัวกรองกิจกรรมในไทม์ไลน์"
              className="flex items-center gap-1 overflow-x-auto py-1"
            >
              {FEED_FILTER_TABS.map((tab) => {
                const active = activeFilter === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => onFilterChange(tab.id)}
                    className={`relative min-h-[44px] rounded-md px-4 py-2 text-sm font-medium whitespace-nowrap shrink-0 transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#4599FF] ${
                      active
                        ? 'text-[#4599FF]'
                        : 'text-[#B0B3B8] hover:bg-[#3A3B3C]/65 hover:text-[#E4E6EB]'
                    }`}
                  >
                    <span>{tab.label}</span>
                    {active && (
                      <span
                        aria-hidden="true"
                        className="absolute inset-x-1 -bottom-1 h-[3px] rounded-t-sm bg-[#2374E1]"
                      />
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
