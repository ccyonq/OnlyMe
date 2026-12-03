import React from 'react';
import { Trash2 } from 'lucide-react';
import { CATEGORY_LABELS, FEED_FILTER_TABS } from '../constants';
import type { FeedFilter, TimelineEvent } from '../types';
import { formatHistoryText, formatRelativeThaiTime, formatThaiClock } from '../utils/statusMath';
import { Avatar } from './Avatar';

interface TimelineFeedProps {
  events: TimelineEvent[];
  now: number;
  activeFilter: FeedFilter;
  isAdmin: boolean;
  onResetFilter: () => void;
  onDeleteEvent?: (eventId: string) => void;
}

export const TimelineFeed: React.FC<TimelineFeedProps> = ({
  events,
  now,
  activeFilter,
  isAdmin,
  onResetFilter,
  onDeleteEvent,
}) => {
  const activeTabLabel =
    FEED_FILTER_TABS.find((t) => t.id === activeFilter)?.label ?? 'โพสต์ทั้งหมด';

  return (
    <section id="timeline-section" aria-label="กิจกรรม 24 ชั่วโมงล่าสุด" className="space-y-3">
      {/* Feed Section Header Strip */}
      <div className="flex items-center justify-between gap-3 rounded-lg border border-[#3E4042]/70 bg-[#242526] px-4 py-3">
        <div className="min-w-0">
          <h2 className="font-display text-base font-bold text-[#E4E6EB] truncate">
            ไทม์ไลน์ 24 ชั่วโมงล่าสุด
          </h2>
          <p className="text-xs text-[#B0B3B8] tabular-nums">
            {activeTabLabel} · {events.length} รายการ
          </p>
        </div>

        {activeFilter !== 'all' && (
          <button
            type="button"
            onClick={onResetFilter}
            className="min-h-[36px] rounded-md bg-[#3A3B3C] px-3 py-1.5 text-xs font-medium text-[#E4E6EB] whitespace-nowrap shrink-0 transition-colors hover:bg-[#4E4F50]"
          >
            ดูทั้งหมด
          </button>
        )}
      </div>

      {/* Activity Stream */}
      {events.length === 0 ? (
        <div className="rounded-lg border border-[#3E4042]/70 bg-[#242526] px-5 py-10 text-center">
          <p className="text-sm font-medium text-[#E4E6EB]">
            {activeFilter === 'all'
              ? 'ยังไม่มีกิจกรรมในรอบ 24 ชั่วโมงที่ผ่านมา'
              : `ไม่พบรายการในหมวด "${activeTabLabel}"`}
          </p>
          <p className="mt-1 text-xs text-[#8A8D91]">
            เมื่อมีการอัปเดตสถานะหรือกิจวัตร รายการจะปรากฏในฟีดนี้โดยอัตโนมัติ
          </p>
          {activeFilter !== 'all' && (
            <button
              type="button"
              onClick={onResetFilter}
              className="mt-4 inline-flex min-h-[38px] items-center justify-center rounded-md bg-[#2374E1] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#1B66C9]"
            >
              แสดงโพสต์ทั้งหมด
            </button>
          )}
        </div>
      ) : (
        <ol className="space-y-3">
          {events.map((event) => {
            const displayText = formatHistoryText(event.text);
            const categoryLabel = CATEGORY_LABELS[event.category] || 'อัปเดตสถานะ';
            const clockTime = formatThaiClock(event.timestamp);
            const relativeTime = formatRelativeThaiTime(event.timestamp, now);

            return (
              <li
                key={event.id}
                className="rounded-lg border border-[#3E4042]/70 bg-[#242526] px-4 py-3.5 transition-colors hover:border-[#4E4F50]"
              >
                <div className="flex items-start gap-3">
                  <Avatar size="sm" className="mt-0.5" />

                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-[#E4E6EB] leading-snug">
                          OnlyMe
                        </p>
                        <p className="mt-0.5 flex flex-wrap items-center gap-x-1.5 text-xs text-[#8A8D91] tabular-nums">
                          <time>{clockTime}</time>
                          <span aria-hidden="true">·</span>
                          <span>{relativeTime}</span>
                          <span aria-hidden="true">·</span>
                          <span>{categoryLabel}</span>
                        </p>
                      </div>

                      {isAdmin && onDeleteEvent && (
                        <button
                          type="button"
                          onClick={() => onDeleteEvent(event.id)}
                          aria-label={`ลบรายการ: ${displayText}`}
                          title="ลบรายการนี้"
                          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[#8A8D91] transition-colors hover:bg-[#3A3B3C] hover:text-[#F3425F] focus-visible:outline-2 focus-visible:outline-[#4599FF]"
                        >
                          <Trash2 className="h-4 w-4" aria-hidden="true" />
                        </button>
                      )}
                    </div>

                    <p className="mt-2.5 text-[15px] leading-relaxed text-[#E4E6EB] break-words">
                      {displayText}
                    </p>
                  </div>
                </div>
              </li>
            );
          })}
        </ol>
      )}
    </section>
  );
};
