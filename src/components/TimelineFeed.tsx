import React from 'react';
import { motion } from 'motion/react';
import { History } from 'lucide-react';
import type { TimelineCategory, TimelineEvent } from '../types';
import { formatThaiClock } from '../utils/statusMath';

interface TimelineFeedProps {
  events: TimelineEvent[];
}

const DOT_COLOR: Record<TimelineCategory, string> = {
  routine: 'bg-[#ffd6a5]',
  food: 'bg-[#ffb5a7]',
  energy: 'bg-[#a8e6cf]',
  status: 'bg-[#a7d8ff]',
  sleep: 'bg-[#d5c6ff]',
  caffeine: 'bg-[#ffe5a5]',
};

export const TimelineFeed: React.FC<TimelineFeedProps> = ({ events }) => {
  return (
    <motion.section
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
      aria-label="ประวัติ 24 ชั่วโมงล่าสุด"
      className="glass-surface rounded-3xl p-5"
    >
      <div className="mb-4 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <History className="h-4 w-4 text-[#a7d8ff]" aria-hidden="true" />
          <h2 className="font-display text-sm font-semibold text-white">
            ประวัติ 24 ชั่วโมงล่าสุด
          </h2>
        </div>
        <span className="text-[11px] tabular-nums text-[#7e88a3]">
          {events.length} รายการ
        </span>
      </div>

      {events.length === 0 ? (
        <div className="rounded-2xl bg-white/[0.025] px-4 py-6 text-center text-xs text-[#838da8]">
          ยังไม่มีกิจกรรมในรอบ 24 ชั่วโมงที่ผ่านมา
        </div>
      ) : (
        <ol className="relative space-y-3.5 pl-4 before:absolute before:bottom-2 before:left-[5px] before:top-2 before:w-px before:bg-white/[0.08]">
          {events.map((event) => (
            <li key={event.id} className="relative flex items-start gap-2.5 text-sm leading-relaxed">
              <span
                aria-hidden="true"
                className={`absolute -left-4 top-[7px] h-2.5 w-2.5 rounded-full ring-4 ring-[#131726] ${DOT_COLOR[event.category] || 'bg-[#a7d8ff]'}`}
              />
              <p className="text-[13px] text-[#dce2f0]">
                <time className="font-medium tabular-nums text-[#9ea9c4]">
                  {formatThaiClock(event.timestamp)}
                </time>
                <span className="mx-1.5 text-white/25" aria-hidden="true">
                  •
                </span>
                <span>{event.text}</span>
              </p>
            </li>
          ))}
        </ol>
      )}
    </motion.section>
  );
};
