import React from 'react';
import { Activity, Clock, Heart, RefreshCw, Smile } from 'lucide-react';
import { APP_VERSION } from '../constants';
import type { StatusDoc } from '../types';
import { formatRelativeThaiTime, formatThaiClock } from '../utils/statusMath';

interface IntroSidebarProps {
  status: StatusDoc;
  now: number;
  recentEventCount: number;
  isFirebaseMode: boolean;
  isCheckingUpdate: boolean;
  updateMessage: string | null;
  onCheckUpdate: () => void;
}

export const IntroSidebar: React.FC<IntroSidebarProps> = ({
  status,
  now,
  recentEventCount,
  isFirebaseMode,
  isCheckingUpdate,
  updateMessage,
  onCheckUpdate,
}) => {
  const relativeTime = formatRelativeThaiTime(status.statusUpdatedAt, now);
  const exactTime = formatThaiClock(status.statusUpdatedAt);

  return (
    <aside
      id="intro-section"
      aria-label="ข้อมูลสถานะปัจจุบัน"
      className="space-y-4 lg:sticky lg:top-[72px] lg:self-start"
    >
      {/* Intro Surface */}
      <div className="rounded-lg border border-[#3E4042]/70 bg-[#242526] p-4">
        <h2 className="font-display text-lg font-bold text-[#E4E6EB]">แนะนำตัว</h2>

        <p className="mt-2.5 pb-4 text-center text-[15px] leading-relaxed text-[#E4E6EB] border-b border-[#3E4042]">
          {status.currentlyDoing}
        </p>

        <dl className="mt-4 space-y-3.5 text-sm">
          <div className="flex items-start gap-3">
            <Smile className="mt-0.5 h-4.5 w-4.5 shrink-0 text-[#8A8D91]" aria-hidden="true" />
            <div className="min-w-0">
              <dt className="text-xs text-[#8A8D91]">อารมณ์ตอนนี้</dt>
              <dd className="mt-0.5 font-medium text-[#E4E6EB] break-words">{status.mood}</dd>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <Clock className="mt-0.5 h-4.5 w-4.5 shrink-0 text-[#8A8D91]" aria-hidden="true" />
            <div className="min-w-0">
              <dt className="text-xs text-[#8A8D91]">อัปเดตล่าสุด</dt>
              <dd className="mt-0.5 text-[#E4E6EB] tabular-nums">
                {relativeTime} · {exactTime}
              </dd>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <Heart className="mt-0.5 h-4.5 w-4.5 shrink-0 text-[#8A8D91]" aria-hidden="true" />
            <div className="min-w-0">
              <dt className="text-xs text-[#8A8D91]">กำลังใจวันนี้</dt>
              <dd className="mt-0.5 font-medium text-[#E4E6EB] tabular-nums">
                {status.dailyBoosts} ครั้ง
              </dd>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <Activity className="mt-0.5 h-4.5 w-4.5 shrink-0 text-[#8A8D91]" aria-hidden="true" />
            <div className="min-w-0">
              <dt className="text-xs text-[#8A8D91]">กิจกรรมในรอบ 24 ชม.</dt>
              <dd className="mt-0.5 text-[#E4E6EB] tabular-nums">
                {recentEventCount} รายการ
              </dd>
            </div>
          </div>
        </dl>
      </div>

      {/* Quiet Facebook-style Left-Rail Footer Utility */}
      <footer className="px-1 text-xs leading-relaxed text-[#8A8D91]">
        {updateMessage && (
          <p role="status" aria-live="polite" className="mb-2 text-[#B0B3B8]">
            {updateMessage}
          </p>
        )}

        <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
          <span className="tabular-nums">OnlyMe v{APP_VERSION}</span>
          <span aria-hidden="true">·</span>
          <span>{isFirebaseMode ? 'ซิงก์ออนไลน์' : 'โหมดทดลองใช้'}</span>
          <span aria-hidden="true">·</span>
          <button
            type="button"
            onClick={onCheckUpdate}
            disabled={isCheckingUpdate}
            className="inline-flex items-center gap-1 text-[#B0B3B8] transition-colors hover:text-[#E4E6EB] hover:underline disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4599FF]"
          >
            <RefreshCw
              className={`h-3 w-3 ${isCheckingUpdate ? 'animate-spin' : ''}`}
              aria-hidden="true"
            />
            <span>{isCheckingUpdate ? 'กำลังตรวจสอบ...' : 'ตรวจสอบอัปเดต'}</span>
          </button>
        </div>
      </footer>
    </aside>
  );
};
