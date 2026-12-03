import React, { useState } from 'react';
import { motion } from 'motion/react';
import {
  Coffee,
  LogOut,
  Moon,
  RotateCcw,
  Send,
  Sun,
  Utensils,
  Wrench,
} from 'lucide-react';
import { PRESET_MOODS, PRESET_STATUSES } from '../constants';
import type { StatusDoc } from '../types';

interface AdminPanelProps {
  status: StatusDoc;
  isDemoMode: boolean;
  onRoutineWakeUp: () => void;
  onRoutineLunch: () => void;
  onRoutineCoffee: () => void;
  onRoutineSleep: () => void;
  onUpdateStatusText: (nextStatus: string) => void;
  onUpdateMood: (nextMood: string) => void;
  onToggleMaintenance: (enabled: boolean) => void;
  onResetDemo?: () => void;
  onLogout: () => void;
}

export const AdminPanel: React.FC<AdminPanelProps> = ({
  status,
  isDemoMode,
  onRoutineWakeUp,
  onRoutineLunch,
  onRoutineCoffee,
  onRoutineSleep,
  onUpdateStatusText,
  onUpdateMood,
  onToggleMaintenance,
  onResetDemo,
  onLogout,
}) => {
  const isMaintenance = Boolean(status.isMaintenance);
  const [customStatus, setCustomStatus] = useState('');
  const [customMood, setCustomMood] = useState('');

  const handleCustomStatusSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = customStatus.trim();
    if (!trimmed) return;
    onUpdateStatusText(trimmed);
    setCustomStatus('');
  };

  const handleCustomMoodSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = customMood.trim();
    if (!trimmed) return;
    onUpdateMood(trimmed);
    setCustomMood('');
  };

  return (
    <motion.section
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 8 }}
      transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
      aria-label="แผงควบคุมผู้ดูแล"
      className="glass-surface rounded-3xl border-[#d5c6ff]/20 p-5 space-y-5"
    >
      {/* Header */}
      <div className="flex items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-base font-semibold text-white">
            แผงควบคุมผู้ดูแล
          </h2>
          <p className="text-xs text-[#95a0ba]">
            อัปเดตสถานะและอารมณ์ได้ทันทีในแตะเดียว
          </p>
        </div>

        <button
          type="button"
          onClick={onLogout}
          className="inline-flex min-h-[40px] items-center gap-1.5 rounded-2xl border border-white/10 bg-white/[0.04] px-3 py-1.5 text-xs font-medium text-[#cbd3e6] whitespace-nowrap shrink-0 transition-colors hover:bg-white/[0.09] hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ffb5a7]"
        >
          <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
          <span>ออกจากระบบ</span>
        </button>
      </div>

      {/* Maintenance Mode Toggle ("กำลังปรับปรุง") */}
      <div
        className={`flex items-center justify-between gap-3 rounded-2xl border p-3.5 transition-colors ${
          isMaintenance
            ? 'border-[#ffd6a5]/35 bg-[#ffd6a5]/[0.10]'
            : 'border-white/[0.08] bg-white/[0.03]'
        }`}
      >
        <div className="flex items-center gap-3 min-w-0">
          <div
            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border ${
              isMaintenance
                ? 'border-[#ffd6a5]/35 bg-[#ffd6a5]/15 text-[#ffd6a5]'
                : 'border-white/[0.08] bg-white/[0.04] text-[#9ea9c4]'
            }`}
          >
            <Wrench className="h-4 w-4" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <span className="block font-display text-sm font-semibold text-white">
              กำลังปรับปรุง
            </span>
            <span className="block text-xs text-[#9ea9c4] truncate">
              {isMaintenance
                ? 'เปิดอยู่ · ซ่อนเนื้อหาอื่นทั้งหมด'
                : 'ปิดอยู่ · แสดงหน้าเว็บปกติ'}
            </span>
          </div>
        </div>

        <button
          type="button"
          role="switch"
          aria-checked={isMaintenance}
          aria-label="สลับโหมดกำลังปรับปรุง"
          onClick={() => onToggleMaintenance(!isMaintenance)}
          className={`inline-flex min-h-[40px] shrink-0 items-center gap-2 rounded-2xl border px-3 py-1.5 text-xs font-semibold transition-all duration-150 active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ffd6a5] ${
            isMaintenance
              ? 'border-[#ffd6a5]/45 bg-[#ffd6a5] text-[#1a140b]'
              : 'border-white/12 bg-white/[0.06] text-[#cbd3e6] hover:bg-white/[0.11] hover:text-white'
          }`}
        >
          <span
            aria-hidden="true"
            className={`relative inline-flex h-4 w-7 items-center rounded-full transition-colors ${
              isMaintenance ? 'bg-[#1a140b]/25' : 'bg-white/15'
            }`}
          >
            <span
              className={`inline-block h-3 w-3 rounded-full transition-transform duration-150 ${
                isMaintenance
                  ? 'translate-x-3.5 bg-[#1a140b]'
                  : 'translate-x-0.5 bg-[#cbd3e6]'
              }`}
            />
          </span>
          <span className="whitespace-nowrap">{isMaintenance ? 'เปิด' : 'ปิด'}</span>
        </button>
      </div>

      {/* 1-Tap Routines */}
      <div>
        <span className="mb-2.5 block text-xs font-medium text-[#9ea9c4]">
          กิจวัตรแตะเดียว (1-Tap Routines)
        </span>
        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={onRoutineWakeUp}
            className="flex min-h-[60px] items-center justify-between rounded-2xl border border-[#ffd6a5]/25 bg-[#ffd6a5]/[0.09] px-3.5 py-3 text-left transition-all duration-150 hover:bg-[#ffd6a5]/[0.15] active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ffd6a5]"
          >
            <span className="font-display text-sm font-semibold text-[#ffe8cc]">
              ตื่นนอน ☀️
            </span>
            <Sun className="h-4 w-4 text-[#ffd6a5]" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={onRoutineLunch}
            className="flex min-h-[60px] items-center justify-between rounded-2xl border border-[#ffb5a7]/25 bg-[#ffb5a7]/[0.09] px-3.5 py-3 text-left transition-all duration-150 hover:bg-[#ffb5a7]/[0.15] active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ffb5a7]"
          >
            <span className="font-display text-sm font-semibold text-[#ffd8d0]">
              พักเที่ยง 🍜
            </span>
            <Utensils className="h-4 w-4 text-[#ffb5a7]" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={onRoutineCoffee}
            className="flex min-h-[60px] items-center justify-between rounded-2xl border border-[#ffe5a5]/25 bg-[#ffe5a5]/[0.09] px-3.5 py-3 text-left transition-all duration-150 hover:bg-[#ffe5a5]/[0.15] active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ffe5a5]"
          >
            <span className="font-display text-sm font-semibold text-[#fff0c9]">
              กินกาแฟ ☕
            </span>
            <Coffee className="h-4 w-4 text-[#ffe5a5]" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={onRoutineSleep}
            className="flex min-h-[60px] items-center justify-between rounded-2xl border border-[#d5c6ff]/25 bg-[#d5c6ff]/[0.09] px-3.5 py-3 text-left transition-all duration-150 hover:bg-[#d5c6ff]/[0.15] active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#d5c6ff]"
          >
            <span className="font-display text-sm font-semibold text-[#ede6ff]">
              เข้านอน 💤
            </span>
            <Moon className="h-4 w-4 text-[#d5c6ff]" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Status Editor */}
      <div className="border-t border-white/[0.06] pt-4 space-y-2.5">
        <span className="block text-xs font-medium text-[#9ea9c4]">
          กำลังทำอะไรอยู่ (เลือกหรือพิมพ์เอง)
        </span>
        <div className="flex flex-wrap gap-1.5">
          {PRESET_STATUSES.map((item) => {
            const active = status.currentlyDoing === item;
            return (
              <button
                key={item}
                type="button"
                onClick={() => onUpdateStatusText(item)}
                className={`min-h-[36px] rounded-2xl border px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                  active
                    ? 'border-[#a7d8ff]/45 bg-[#a7d8ff]/20 text-white'
                    : 'border-white/[0.08] bg-white/[0.03] text-[#bfc8dc] hover:bg-white/[0.08] hover:text-white'
                }`}
              >
                {item}
              </button>
            );
          })}
        </div>

        <form onSubmit={handleCustomStatusSubmit} className="flex gap-2">
          <input
            type="text"
            value={customStatus}
            onChange={(e) => setCustomStatus(e.target.value)}
            placeholder="พิมพ์สถานะเอง เช่น กำลังอ่านหนังสือ 📖"
            maxLength={60}
            className="min-h-[44px] flex-1 rounded-2xl border border-white/10 bg-[#0d101b]/70 px-3.5 text-xs text-white placeholder:text-[#6f7994] focus:border-[#a7d8ff]/50 focus:outline-none"
          />
          <button
            type="submit"
            aria-label="บันทึกสถานะที่พิมพ์เอง"
            className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-2xl border border-[#a7d8ff]/30 bg-[#a7d8ff]/15 text-[#d9efff] transition-colors hover:bg-[#a7d8ff]/25"
          >
            <Send className="h-4 w-4" aria-hidden="true" />
          </button>
        </form>
      </div>

      {/* Mood Editor */}
      <div className="border-t border-white/[0.06] pt-4 space-y-2.5">
        <span className="block text-xs font-medium text-[#9ea9c4]">
          อารมณ์ตอนนี้ (เลือกหรือพิมพ์เอง)
        </span>
        <div className="flex flex-wrap gap-1.5">
          {PRESET_MOODS.map((item) => {
            const active = status.mood === item;
            return (
              <button
                key={item}
                type="button"
                onClick={() => onUpdateMood(item)}
                className={`min-h-[36px] rounded-2xl border px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                  active
                    ? 'border-[#d5c6ff]/45 bg-[#d5c6ff]/20 text-white'
                    : 'border-white/[0.08] bg-white/[0.03] text-[#bfc8dc] hover:bg-white/[0.08] hover:text-white'
                }`}
              >
                {item}
              </button>
            );
          })}
        </div>

        <form onSubmit={handleCustomMoodSubmit} className="flex gap-2">
          <input
            type="text"
            value={customMood}
            onChange={(e) => setCustomMood(e.target.value)}
            placeholder="พิมพ์อารมณ์เอง เช่น 🌈 สดใสมาก"
            maxLength={40}
            className="min-h-[44px] flex-1 rounded-2xl border border-white/10 bg-[#0d101b]/70 px-3.5 text-xs text-white placeholder:text-[#6f7994] focus:border-[#d5c6ff]/50 focus:outline-none"
          />
          <button
            type="submit"
            aria-label="บันทึกอารมณ์ที่พิมพ์เอง"
            className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-2xl border border-[#d5c6ff]/30 bg-[#d5c6ff]/15 text-[#efe8ff] transition-colors hover:bg-[#d5c6ff]/25"
          >
            <Send className="h-4 w-4" aria-hidden="true" />
          </button>
        </form>
      </div>

      {isDemoMode && onResetDemo && (
        <div className="border-t border-white/[0.06] pt-4">
          <button
            type="button"
            onClick={onResetDemo}
            className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-2xl border border-white/[0.07] bg-transparent px-3 py-2 text-xs text-[#919cb6] transition-colors hover:bg-white/[0.04] hover:text-white"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>รีเซ็ตข้อมูลโหมดทดลองเป็นค่าเริ่มต้น</span>
          </button>
        </div>
      )}
    </motion.section>
  );
};
