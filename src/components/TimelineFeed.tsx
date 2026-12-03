import React from 'react';
import { Coffee, MessageCircle, Moon, Sun, Trash2, Utensils, Zap } from 'lucide-react';
import type { TimelineCategory, TimelineEvent } from '../types';
import { formatHistoryText, formatThaiClock } from '../utils/statusMath';

interface TimelineFeedProps {
  events: TimelineEvent[];
  isAdmin: boolean;
  onDeleteEvent?: (eventId: string) => void;
}

const CATEGORY_STYLES: Record<
  TimelineCategory,
  { icon: React.FC<{ className?: string }>; badgeClass: string }
> = {
  routine: {
    icon: Sun,
    badgeClass: 'border-[#ffd6a5]/25 bg-[#ffd6a5]/[0.10] text-[#ffd6a5]',
  },
  food: {
    icon: Utensils,
    badgeClass: 'border-[#ffb5a7]/25 bg-[#ffb5a7]/[0.10] text-[#ffb5a7]',
  },
  caffeine: {
    icon: Coffee,
    badgeClass: 'border-[#ffe5a5]/25 bg-[#ffe5a5]/[0.10] text-[#ffe5a5]',
  },
  sleep: {
    icon: Moon,
    badgeClass: 'border-[#d5c6ff]/25 bg-[#d5c6ff]/[0.10] text-[#d5c6ff]',
  },
  energy: {
    icon: Zap,
    badgeClass: 'border-[#a8e6cf]/25 bg-[#a8e6cf]/[0.10] text-[#a8e6cf]',
  },
  status: {
    icon: MessageCircle,
    badgeClass: 'border-[#a7d8ff]/25 bg-[#a7d8ff]/[0.10] text-[#a7d8ff]',
  },
};

export const TimelineFeed: React.FC<TimelineFeedProps> = ({
  events,
  isAdmin,
  onDeleteEvent,
}) => {
  return (
    <section
      id="timeline-section"
      aria-label="กิจกรรม 24 ชั่วโมงล่าสุด"
      className="glass-surface rounded-3xl p-5"
    >
      <div className="mb-3.5 flex items-center justify-between gap-3">
        <h2 className="font-display text-sm font-semibold text-white">
          ไทม์ไลน์ 24 ชั่วโมงล่าสุด
        </h2>
        <span className="text-xs text-[#8f9ab4] tabular-nums">
          {events.length} รายการ
        </span>
      </div>

      {events.length === 0 ? (
        <div className="rounded-2xl border border-white/[0.06] bg-white/[0.025] px-4 py-6 text-center">
          <p className="text-xs font-medium text-[#b9c3da]">
            ยังไม่มีกิจกรรมในรอบ 24 ชั่วโมงที่ผ่านมา
          </p>
        </div>
      ) : (
        <ol className="space-y-2.5">
          {events.map((event) => {
            const displayText = formatHistoryText(event.text);
            const clockTime = formatThaiClock(event.timestamp);
            const style = CATEGORY_STYLES[event.category] || CATEGORY_STYLES.status;
            const Icon = style.icon;

            return (
              <li
                key={event.id}
                className="flex items-center justify-between gap-3 rounded-2xl border border-white/[0.06] bg-white/[0.03] px-3.5 py-2.5"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border ${style.badgeClass}`}
                    aria-hidden="true"
                  >
                    <Icon className="h-4 w-4" />
                  </div>

                  <div className="min-w-0">
                    <p className="text-sm font-medium text-[#eef1f8] leading-snug break-words">
                      {displayText}
                    </p>
                    <time className="block text-[11px] text-[#8994ae] tabular-nums">
                      {clockTime}
                    </time>
                  </div>
                </div>

                {isAdmin && onDeleteEvent && (
                  <button
                    type="button"
                    onClick={() => onDeleteEvent(event.id)}
                    aria-label={`ลบรายการ: ${displayText}`}
                    title="ลบรายการนี้"
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-[#8994ae] transition-colors hover:bg-white/[0.08] hover:text-[#ffb5a7] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ffb5a7]"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </button>
                )}
              </li>
            );
          })}
        </ol>
      )}
    </section>
  );
};
