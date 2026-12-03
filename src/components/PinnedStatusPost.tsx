import React, { useState } from 'react';
import { Heart, Link2, Pin } from 'lucide-react';
import type { StatusDoc } from '../types';
import { formatRelativeThaiTime, formatThaiClock } from '../utils/statusMath';
import { Avatar } from './Avatar';

interface PinnedStatusPostProps {
  status: StatusDoc;
  now: number;
  onBoost: () => Promise<void> | void;
  onShareLink: () => void;
}

export const PinnedStatusPost: React.FC<PinnedStatusPostProps> = ({
  status,
  now,
  onBoost,
  onShareLink,
}) => {
  const [justBoosted, setJustBoosted] = useState(false);

  const relativeTime = formatRelativeThaiTime(status.statusUpdatedAt, now);
  const exactClock = formatThaiClock(status.statusUpdatedAt);

  const handleBoost = async () => {
    setJustBoosted(true);
    window.setTimeout(() => setJustBoosted(false), 240);
    await onBoost();
  };

  return (
    <article
      aria-label="สถานะปัจจุบันที่ปักหมุด"
      className="rounded-lg border border-[#3E4042]/70 bg-[#242526]"
    >
      {/* Subtle Pinned Header Strip */}
      <div className="flex items-center gap-1.5 border-b border-[#3E4042]/70 px-4 py-2 text-xs font-medium text-[#B0B3B8]">
        <Pin className="h-3.5 w-3.5 shrink-0 text-[#8A8D91]" aria-hidden="true" />
        <span>โพสต์ปักหมุด · สถานะปัจจุบัน</span>
      </div>

      {/* Post Author Header */}
      <div className="flex items-start gap-3 px-4 pt-3.5">
        <Avatar size="md" />
        <div className="min-w-0 flex-1">
          <p className="text-[15px] leading-snug text-[#E4E6EB]">
            <span className="font-semibold">OnlyMe</span>
            <span className="text-[#B0B3B8]"> กำลังรู้สึก </span>
            <span className="font-medium text-[#E4E6EB]">{status.mood}</span>
          </p>
          <p className="mt-0.5 flex flex-wrap items-center gap-x-1.5 text-xs text-[#B0B3B8] tabular-nums">
            <span>{relativeTime}</span>
            <span aria-hidden="true">·</span>
            <time>{exactClock}</time>
          </p>
        </div>
      </div>

      {/* Main Status Body */}
      <div className="px-4 py-5">
        <p className="font-display text-xl sm:text-2xl font-semibold leading-snug text-[#E4E6EB] break-words text-balance">
          {status.currentlyDoing}
        </p>
      </div>

      {/* Reaction Summary Line */}
      <div className="flex items-center justify-between px-4 pb-2.5 text-xs text-[#B0B3B8]">
        <div className="flex items-center gap-1.5">
          <span
            aria-hidden="true"
            className="inline-flex h-4.5 w-4.5 items-center justify-center rounded-full bg-[#F3425F] text-white"
          >
            <Heart className="h-2.5 w-2.5 fill-white" />
          </span>
          <span className="tabular-nums">{status.dailyBoosts} กำลังใจวันนี้</span>
        </div>
        <span>สาธารณะ</span>
      </div>

      {/* Facebook-style Post Action Bar */}
      <div className="mx-4 grid grid-cols-2 gap-1 border-t border-[#3E4042] py-1">
        <button
          type="button"
          onClick={handleBoost}
          className="flex min-h-[40px] items-center justify-center gap-2 rounded-md px-3 py-2 text-sm font-medium text-[#B0B3B8] whitespace-nowrap transition-colors duration-150 hover:bg-[#3A3B3C] hover:text-[#E4E6EB] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#4599FF]"
        >
          <Heart
            className={`h-4 w-4 shrink-0 transition-transform duration-150 ${
              justBoosted
                ? 'scale-125 fill-[#F3425F] text-[#F3425F]'
                : 'text-[#F3425F] fill-[#F3425F]/20'
            }`}
            aria-hidden="true"
          />
          <span>ส่งกำลังใจ</span>
        </button>

        <button
          type="button"
          onClick={onShareLink}
          className="flex min-h-[40px] items-center justify-center gap-2 rounded-md px-3 py-2 text-sm font-medium text-[#B0B3B8] whitespace-nowrap transition-colors duration-150 hover:bg-[#3A3B3C] hover:text-[#E4E6EB] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#4599FF]"
        >
          <Link2 className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>คัดลอกลิงก์</span>
        </button>
      </div>
    </article>
  );
};
