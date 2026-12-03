import React from 'react';
import { motion } from 'motion/react';
import { Clock } from 'lucide-react';
import type { StatusDoc } from '../types';
import { formatRelativeThaiTime } from '../utils/statusMath';

interface StatusHeroCardProps {
  status: StatusDoc;
  now: number;
}

export const StatusHeroCard: React.FC<StatusHeroCardProps> = ({ status, now }) => {
  const relativeStatusTime = formatRelativeThaiTime(status.statusUpdatedAt, now);

  return (
    <motion.section
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
      aria-label="สถานะและอารมณ์ปัจจุบัน"
      className="glass-surface relative overflow-hidden rounded-3xl p-5"
    >
      {/* Soft top-right ambient tint */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-12 -top-12 h-36 w-36 rounded-full bg-[#a7d8ff]/[0.09] blur-2xl"
      />

      <div className="relative space-y-4">
        {/* กำลังทำอะไรอยู่ (Currently Doing) */}
        <div>
          <span className="block text-xs font-medium text-[#95a0ba] mb-2">
            กำลังทำอะไรอยู่
          </span>

          <div className="inline-flex max-w-full items-center gap-2.5 rounded-2xl border border-[#a7d8ff]/25 bg-[#a7d8ff]/[0.11] px-4 py-2.5 text-[#dff1ff]">
            <span className="relative flex h-2.5 w-2.5 shrink-0" aria-hidden="true">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#a7d8ff] opacity-65" />
              <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-[#a7d8ff]" />
            </span>
            <span
              aria-live="polite"
              className="font-display text-base font-semibold tracking-tight text-white leading-snug break-words"
            >
              {status.currentlyDoing}
            </span>
          </div>

          <div className="mt-2 flex items-center gap-1.5 text-xs text-[#8994ae]">
            <Clock className="h-3.5 w-3.5 shrink-0 text-[#a7d8ff]/70" aria-hidden="true" />
            <span>อัปเดตเมื่อ {relativeStatusTime}</span>
          </div>
        </div>

        <div className="h-px bg-white/[0.06]" />

        {/* อารมณ์ (Mood) */}
        <div className="flex items-center justify-between gap-3">
          <span className="text-xs font-medium text-[#95a0ba]">อารมณ์ตอนนี้</span>

          <div className="inline-flex items-center gap-2 rounded-2xl border border-[#d5c6ff]/25 bg-[#d5c6ff]/[0.12] px-3.5 py-1.5 text-sm font-medium text-[#efe8ff]">
            <span>{status.mood}</span>
          </div>
        </div>
      </div>
    </motion.section>
  );
};
