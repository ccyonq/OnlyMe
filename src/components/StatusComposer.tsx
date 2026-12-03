import React, { useState } from 'react';
import { motion } from 'motion/react';
import {
  Coffee,
  ListChecks,
  Moon,
  RotateCcw,
  Send,
  Smile,
  Sun,
  Utensils,
} from 'lucide-react';
import { PRESET_MOODS, PRESET_STATUSES } from '../constants';
import type { StatusDoc } from '../types';
import { Avatar } from './Avatar';

interface StatusComposerProps {
  status: StatusDoc;
  isDemoMode: boolean;
  onRoutineWakeUp: () => void;
  onRoutineLunch: () => void;
  onRoutineCoffee: () => void;
  onRoutineSleep: () => void;
  onUpdateStatusText: (nextStatus: string) => void;
  onUpdateMood: (nextMood: string) => void;
  onResetDemo?: () => void;
}

type ComposerTray = 'none' | 'statuses' | 'moods';

export const StatusComposer: React.FC<StatusComposerProps> = ({
  status,
  isDemoMode,
  onRoutineWakeUp,
  onRoutineLunch,
  onRoutineCoffee,
  onRoutineSleep,
  onUpdateStatusText,
  onUpdateMood,
  onResetDemo,
}) => {
  const [customStatus, setCustomStatus] = useState('');
  const [customMood, setCustomMood] = useState('');
  const [activeTray, setActiveTray] = useState<ComposerTray>('none');

  const handleStatusSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = customStatus.trim();
    if (!trimmed) return;
    onUpdateStatusText(trimmed);
    setCustomStatus('');
  };

  const handleMoodSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = customMood.trim();
    if (!trimmed) return;
    onUpdateMood(trimmed);
    setCustomMood('');
  };

  const toggleTray = (tray: ComposerTray) => {
    setActiveTray((prev) => (prev === tray ? 'none' : tray));
  };

  return (
    <motion.section
      id="status-composer"
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 6 }}
      transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
      aria-label="โพสต์อัปเดตสถานะ"
      className="rounded-lg border border-[#3E4042]/70 bg-[#242526] p-4"
    >
      {/* Top Composer Input Row */}
      <form onSubmit={handleStatusSubmit} className="flex items-center gap-2.5">
        <Avatar size="md" />
        <input
          type="text"
          value={customStatus}
          onChange={(e) => setCustomStatus(e.target.value)}
          placeholder="คุณกำลังทำอะไรอยู่ตอนนี้..."
          maxLength={120}
          aria-label="พิมพ์สถานะใหม่"
          className="min-h-[42px] flex-1 rounded-full bg-[#3A3B3C] px-4 text-sm text-[#E4E6EB] placeholder:text-[#B0B3B8] transition-colors focus:bg-[#424345] focus:outline-2 focus:outline-[#4599FF]"
        />
        <button
          type="submit"
          disabled={!customStatus.trim()}
          className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-md bg-[#2374E1] px-4 py-2 text-sm font-semibold text-white whitespace-nowrap shrink-0 transition-colors hover:bg-[#1B66C9] disabled:bg-[#3A3B3C] disabled:text-[#8A8D91] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4599FF]"
        >
          <Send className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>โพสต์</span>
        </button>
      </form>

      {/* Facebook-style Quick Action Bar */}
      <div className="mt-3 grid grid-cols-2 gap-1 border-t border-[#3E4042] pt-2.5 sm:grid-cols-4">
        <button
          type="button"
          onClick={onRoutineWakeUp}
          className="flex min-h-[40px] items-center justify-center gap-2 rounded-md px-2 py-2 text-xs font-medium text-[#B0B3B8] whitespace-nowrap transition-colors hover:bg-[#3A3B3C] hover:text-[#E4E6EB]"
        >
          <Sun className="h-4 w-4 shrink-0 text-[#F7B928]" aria-hidden="true" />
          <span>ตื่นนอน</span>
        </button>

        <button
          type="button"
          onClick={onRoutineLunch}
          className="flex min-h-[40px] items-center justify-center gap-2 rounded-md px-2 py-2 text-xs font-medium text-[#B0B3B8] whitespace-nowrap transition-colors hover:bg-[#3A3B3C] hover:text-[#E4E6EB]"
        >
          <Utensils className="h-4 w-4 shrink-0 text-[#F3425F]" aria-hidden="true" />
          <span>พักเที่ยง</span>
        </button>

        <button
          type="button"
          onClick={onRoutineCoffee}
          className="flex min-h-[40px] items-center justify-center gap-2 rounded-md px-2 py-2 text-xs font-medium text-[#B0B3B8] whitespace-nowrap transition-colors hover:bg-[#3A3B3C] hover:text-[#E4E6EB]"
        >
          <Coffee className="h-4 w-4 shrink-0 text-[#45BD62]" aria-hidden="true" />
          <span>กินกาแฟ</span>
        </button>

        <button
          type="button"
          onClick={onRoutineSleep}
          className="flex min-h-[40px] items-center justify-center gap-2 rounded-md px-2 py-2 text-xs font-medium text-[#B0B3B8] whitespace-nowrap transition-colors hover:bg-[#3A3B3C] hover:text-[#E4E6EB]"
        >
          <Moon className="h-4 w-4 shrink-0 text-[#4599FF]" aria-hidden="true" />
          <span>เข้านอน</span>
        </button>
      </div>

      {/* Secondary Toggle Row: Presets & Mood Selector */}
      <div className="mt-2 flex flex-wrap items-center justify-between gap-2 border-t border-[#3E4042]/70 pt-2.5">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => toggleTray('statuses')}
            aria-expanded={activeTray === 'statuses'}
            className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
              activeTray === 'statuses'
                ? 'bg-[#2374E1]/20 text-[#4599FF]'
                : 'text-[#B0B3B8] hover:bg-[#3A3B3C] hover:text-[#E4E6EB]'
            }`}
          >
            <ListChecks className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>สถานะด่วน</span>
          </button>

          <button
            type="button"
            onClick={() => toggleTray('moods')}
            aria-expanded={activeTray === 'moods'}
            className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
              activeTray === 'moods'
                ? 'bg-[#2374E1]/20 text-[#4599FF]'
                : 'text-[#B0B3B8] hover:bg-[#3A3B3C] hover:text-[#E4E6EB]'
            }`}
          >
            <Smile className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>ความรู้สึก / อารมณ์</span>
          </button>
        </div>

        {isDemoMode && onResetDemo && (
          <button
            type="button"
            onClick={onResetDemo}
            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs text-[#8A8D91] whitespace-nowrap transition-colors hover:bg-[#3A3B3C] hover:text-[#E4E6EB]"
          >
            <RotateCcw className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>รีเซ็ตข้อมูลทดลอง</span>
          </button>
        )}
      </div>

      {/* Expandable Preset Status Tray */}
      {activeTray === 'statuses' && (
        <div className="mt-3 border-t border-[#3E4042] pt-3">
          <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
            {PRESET_STATUSES.map((item) => {
              const active = status.currentlyDoing === item;
              return (
                <button
                  key={item}
                  type="button"
                  onClick={() => {
                    onUpdateStatusText(item);
                    setActiveTray('none');
                  }}
                  className={`flex min-h-[38px] items-center rounded-md px-3 py-2 text-left text-xs font-medium transition-colors ${
                    active
                      ? 'bg-[#2374E1]/20 text-[#4599FF]'
                      : 'bg-[#3A3B3C]/65 text-[#E4E6EB] hover:bg-[#4E4F50]'
                  }`}
                >
                  <span className="truncate">{item}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Expandable Mood Selector Tray */}
      {activeTray === 'moods' && (
        <div className="mt-3 space-y-3 border-t border-[#3E4042] pt-3">
          <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-4">
            {PRESET_MOODS.map((item) => {
              const active = status.mood === item;
              return (
                <button
                  key={item}
                  type="button"
                  onClick={() => {
                    onUpdateMood(item);
                    setActiveTray('none');
                  }}
                  className={`flex min-h-[38px] items-center justify-center rounded-md px-2.5 py-2 text-xs font-medium whitespace-nowrap transition-colors ${
                    active
                      ? 'bg-[#2374E1]/20 text-[#4599FF]'
                      : 'bg-[#3A3B3C]/65 text-[#E4E6EB] hover:bg-[#4E4F50]'
                  }`}
                >
                  <span className="truncate">{item}</span>
                </button>
              );
            })}
          </div>

          <form onSubmit={handleMoodSubmit} className="flex items-center gap-2">
            <input
              type="text"
              value={customMood}
              onChange={(e) => setCustomMood(e.target.value)}
              placeholder="พิมพ์อารมณ์เอง เช่น 🌈 สดใสมาก"
              maxLength={80}
              aria-label="พิมพ์อารมณ์เอง"
              className="min-h-[40px] flex-1 rounded-full bg-[#3A3B3C] px-4 text-xs text-[#E4E6EB] placeholder:text-[#B0B3B8] focus:bg-[#424345] focus:outline-2 focus:outline-[#4599FF]"
            />
            <button
              type="submit"
              disabled={!customMood.trim()}
              className="inline-flex min-h-[38px] items-center justify-center rounded-md bg-[#2374E1] px-3.5 py-1.5 text-xs font-semibold text-white whitespace-nowrap shrink-0 transition-colors hover:bg-[#1B66C9] disabled:bg-[#3A3B3C] disabled:text-[#8A8D91]"
            >
              บันทึกอารมณ์
            </button>
          </form>
        </div>
      )}
    </motion.section>
  );
};
