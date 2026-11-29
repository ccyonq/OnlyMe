import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ChevronDown, History, Trash2, X } from 'lucide-react';
import type { TimelineCategory, TimelineEvent } from '../types';
import { formatThaiClock } from '../utils/statusMath';

interface TimelineFeedProps {
  events: TimelineEvent[];
  isAdmin?: boolean;
  onDeleteEvent?: (eventId: string) => void;
  onClearAll?: () => void;
}

const DOT_COLOR: Record<TimelineCategory, string> = {
  routine: 'bg-[#ffd6a5]',
  food: 'bg-[#ffb5a7]',
  energy: 'bg-[#a8e6cf]',
  status: 'bg-[#a7d8ff]',
  sleep: 'bg-[#d5c6ff]',
  caffeine: 'bg-[#ffe5a5]',
};

function formatHistoryText(raw: string): string {
  let text = raw.trim();
  const quotedMatch = text.match(
    /^(?:อัปเดตสถานะเป็น|อัพเดทสถานะเป็น|เปลี่ยนอารมณ์เป็น)\s*"([\s\S]*)"$/
  );
  if (quotedMatch) {
    text = quotedMatch[1];
  } else {
    text = text
      .replace(/^(?:อัปเดตสถานะเป็น|อัพเดทสถานะเป็น|เปลี่ยนอารมณ์เป็น|ปรับค่าสถานะเป็น)\s*/u, '')
      .trim();
  }

  return text
    .replace(/\s*\((?:[+-]?\d+%[^)]*|.*คาเฟอีน[^)]*|2\s*ชม\.|เริ่มฟื้นฟูพลังงานอัตโนมัติ)\)\s*$/u, '')
    .trim();
}

export const TimelineFeed: React.FC<TimelineFeedProps> = ({
  events,
  isAdmin = false,
  onDeleteEvent,
  onClearAll,
}) => {
  const [isExpanded, setIsExpanded] = useState(true);
  const [confirmClear, setConfirmClear] = useState(false);

  useEffect(() => {
    if (!isAdmin || events.length === 0) {
      setConfirmClear(false);
    }
  }, [isAdmin, events.length]);

  const handleConfirmClear = () => {
    setConfirmClear(false);
    onClearAll?.();
  };

  return (
    <motion.section
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
      aria-label="ประวัติ 24 ชั่วโมงล่าสุด"
      className="glass-surface rounded-3xl p-5"
    >
      {/* Header with collapse toggle + admin clear button */}
      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => setIsExpanded((prev) => !prev)}
          aria-expanded={isExpanded}
          aria-controls="timeline-history-content"
          className="flex min-h-[40px] flex-1 items-center justify-between gap-2 rounded-2xl text-left transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#a7d8ff]"
        >
          <div className="flex items-center gap-2 min-w-0">
            <History className="h-4 w-4 shrink-0 text-[#a7d8ff]" aria-hidden="true" />
            <h2 className="font-display text-sm font-semibold text-white truncate">
              ประวัติ 24 ชั่วโมงล่าสุด
            </h2>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <span className="text-[11px] tabular-nums text-[#7e88a3]">
              {events.length} รายการ
            </span>
            <ChevronDown
              className={`h-4 w-4 text-[#8b95af] transition-transform duration-200 ${
                isExpanded ? 'rotate-180' : 'rotate-0'
              }`}
              aria-hidden="true"
            />
          </div>
        </button>

        {isAdmin && events.length > 0 && onClearAll && !confirmClear && (
          <button
            type="button"
            onClick={() => {
              setIsExpanded(true);
              setConfirmClear(true);
            }}
            className="inline-flex min-h-[34px] shrink-0 items-center gap-1 rounded-xl border border-[#ffb5a7]/25 bg-[#ffb5a7]/[0.08] px-2.5 py-1 text-[11px] font-medium text-[#ffd4cb] transition-colors hover:bg-[#ffb5a7]/[0.16] active:scale-[0.97]"
          >
            <Trash2 className="h-3 w-3" aria-hidden="true" />
            <span>ล้างประวัติ</span>
          </button>
        )}
      </div>

      {/* Collapsible & Scrollable Body */}
      <AnimatePresence initial={false}>
        {isExpanded && (
          <motion.div
            id="timeline-history-content"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className="overflow-hidden"
          >
            <div className="pt-4">
              <AnimatePresence>
                {isAdmin && confirmClear && events.length > 0 && (
                  <motion.div
                    initial={{ opacity: 0, y: -4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -4 }}
                    transition={{ duration: 0.16 }}
                    className="mb-4 flex items-center justify-between gap-2 rounded-2xl border border-[#ffb5a7]/30 bg-[#ffb5a7]/[0.09] px-3.5 py-2.5"
                  >
                    <span className="text-xs font-medium text-[#ffe0da]">
                      ล้างประวัติ 24 ชม. ทั้งหมด?
                    </span>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => setConfirmClear(false)}
                        className="min-h-[34px] rounded-xl bg-white/[0.08] px-3 text-xs font-medium text-[#d5dced] transition-colors hover:bg-white/[0.14]"
                      >
                        ยกเลิก
                      </button>
                      <button
                        type="button"
                        onClick={handleConfirmClear}
                        className="min-h-[34px] rounded-xl bg-[#ffb5a7] px-3 text-xs font-semibold text-[#1a1016] transition-opacity hover:opacity-90"
                      >
                        ยืนยันล้าง
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {events.length === 0 ? (
                <div className="rounded-2xl bg-white/[0.025] px-4 py-6 text-center text-xs text-[#838da8]">
                  ยังไม่มีกิจกรรมในรอบ 24 ชั่วโมงที่ผ่านมา
                </div>
              ) : (
                <div className="max-h-[240px] overflow-y-auto overscroll-contain pl-1 pr-1.5">
                  <ol className="relative space-y-3 pl-4 before:absolute before:bottom-2 before:left-[5px] before:top-2 before:w-px before:bg-white/[0.08]">
                    {events.map((event) => {
                      const displayText = formatHistoryText(event.text);
                      return (
                        <li
                          key={event.id}
                          className="relative flex items-start justify-between gap-2 text-sm leading-relaxed"
                        >
                          <span
                            aria-hidden="true"
                            className={`absolute -left-4 top-[8px] h-2.5 w-2.5 rounded-full ring-4 ring-[#131726] ${DOT_COLOR[event.category] || 'bg-[#a7d8ff]'}`}
                          />
                          <p className="min-w-0 flex-1 py-0.5 text-[13px] text-[#dce2f0]">
                            <time className="font-medium tabular-nums text-[#9ea9c4]">
                              {formatThaiClock(event.timestamp)}
                            </time>
                            <span className="mx-1.5 text-white/25" aria-hidden="true">
                              •
                            </span>
                            <span className="break-words">{displayText}</span>
                          </p>

                          {isAdmin && onDeleteEvent && (
                            <button
                              type="button"
                              onClick={() => onDeleteEvent(event.id)}
                              aria-label={`ลบรายการ: ${displayText}`}
                              title="ลบรายการนี้"
                              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl text-[#8b95af] transition-colors hover:bg-[#ffb5a7]/15 hover:text-[#ffb5a7] active:scale-[0.94]"
                            >
                              <X className="h-3.5 w-3.5" aria-hidden="true" />
                            </button>
                          )}
                        </li>
                      );
                    })}
                  </ol>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.section>
  );
};
