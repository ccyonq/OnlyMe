import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import {
  Coffee,
  LogOut,
  Moon,
  RotateCcw,
  Send,
  Sliders,
  Snowflake,
  Sun,
  Utensils,
} from 'lucide-react';
import { PRESET_MOODS, PRESET_STATUSES } from '../constants';
import type { ComputedStats, StatusDoc } from '../types';

interface AdminPanelProps {
  status: StatusDoc;
  computed: ComputedStats;
  isDemoMode: boolean;
  onRoutineWakeUp: () => void;
  onRoutineLunch: () => void;
  onRoutineCoffee: () => void;
  onRoutineSleep: () => void;
  onQuickDelta: (field: 'fullness' | 'energy', delta: number, logLabel: string) => void;
  onSetStatsExact: (fullness: number, energy: number) => void;
  onUpdateStatusText: (nextStatus: string) => void;
  onUpdateMood: (nextMood: string) => void;
  onToggleFreeze: () => void;
  onToggleCaffeine: () => void;
  onResetDemo?: () => void;
  onLogout: () => void;
}

export const AdminPanel: React.FC<AdminPanelProps> = ({
  status,
  computed,
  isDemoMode,
  onRoutineWakeUp,
  onRoutineLunch,
  onRoutineCoffee,
  onRoutineSleep,
  onQuickDelta,
  onSetStatsExact,
  onUpdateStatusText,
  onUpdateMood,
  onToggleFreeze,
  onToggleCaffeine,
  onResetDemo,
  onLogout,
}) => {
  const [customStatus, setCustomStatus] = useState('');
  const [customMood, setCustomMood] = useState('');
  const [showManualSliders, setShowManualSliders] = useState(false);
  const [draftFullness, setDraftFullness] = useState(computed.fullness);
  const [draftEnergy, setDraftEnergy] = useState(computed.energy);

  useEffect(() => {
    setDraftFullness(computed.fullness);
    setDraftEnergy(computed.energy);
  }, [computed.fullness, computed.energy]);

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
            อัปเดตสถานะและกิจวัตรได้ทันทีในแตะเดียว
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

      {/* 1-Tap Routines */}
      <div>
        <span className="mb-2.5 block text-xs font-medium text-[#9ea9c4]">
          กิจวัตรแตะเดียว (1-Tap Routines)
        </span>
        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={onRoutineWakeUp}
            className="flex min-h-[72px] flex-col items-start justify-between rounded-2xl border border-[#ffd6a5]/25 bg-[#ffd6a5]/[0.09] p-3.5 text-left transition-all duration-150 hover:bg-[#ffd6a5]/[0.15] active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ffd6a5]"
          >
            <div className="flex w-full items-center justify-between">
              <span className="font-display text-sm font-semibold text-[#ffe8cc]">
                ตื่นนอน ☀️
              </span>
              <Sun className="h-4 w-4 text-[#ffd6a5]" aria-hidden="true" />
            </div>
            <span className="mt-1 text-[11px] text-[#d8c4ae]">
              ปิดโหมดหลับ · เติมพลัง
            </span>
          </button>

          <button
            type="button"
            onClick={onRoutineLunch}
            className="flex min-h-[72px] flex-col items-start justify-between rounded-2xl border border-[#ffb5a7]/25 bg-[#ffb5a7]/[0.09] p-3.5 text-left transition-all duration-150 hover:bg-[#ffb5a7]/[0.15] active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ffb5a7]"
          >
            <div className="flex w-full items-center justify-between">
              <span className="font-display text-sm font-semibold text-[#ffd8d0]">
                พักเที่ยง 🍜
              </span>
              <Utensils className="h-4 w-4 text-[#ffb5a7]" aria-hidden="true" />
            </div>
            <span className="mt-1 text-[11px] text-[#dbbdb8]">
              +40% ความอิ่ม · บันทึกเวลา
            </span>
          </button>

          <button
            type="button"
            onClick={onRoutineCoffee}
            className="flex min-h-[72px] flex-col items-start justify-between rounded-2xl border border-[#ffe5a5]/25 bg-[#ffe5a5]/[0.09] p-3.5 text-left transition-all duration-150 hover:bg-[#ffe5a5]/[0.15] active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ffe5a5]"
          >
            <div className="flex w-full items-center justify-between">
              <span className="font-display text-sm font-semibold text-[#fff0c9]">
                กินกาแฟ ☕
              </span>
              <Coffee className="h-4 w-4 text-[#ffe5a5]" aria-hidden="true" />
            </div>
            <span className="mt-1 text-[11px] text-[#dcd0b0]">
              หยุดลดพลังงาน 2 ชม.
            </span>
          </button>

          <button
            type="button"
            onClick={onRoutineSleep}
            className={`flex min-h-[72px] flex-col items-start justify-between rounded-2xl border p-3.5 text-left transition-all duration-150 active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#d5c6ff] ${
              status.isSleeping
                ? 'border-[#d5c6ff]/50 bg-[#d5c6ff]/[0.19]'
                : 'border-[#d5c6ff]/25 bg-[#d5c6ff]/[0.09] hover:bg-[#d5c6ff]/[0.15]'
            }`}
          >
            <div className="flex w-full items-center justify-between">
              <span className="font-display text-sm font-semibold text-[#ede6ff]">
                เข้านอน 💤
              </span>
              <Moon className="h-4 w-4 text-[#d5c6ff]" aria-hidden="true" />
            </div>
            <span className="mt-1 text-[11px] text-[#c7bddc]">
              {status.isSleeping ? 'กำลังฟื้นฟูพลังงานอยู่' : 'เปิดโหมดฟื้นฟูพลังงาน'}
            </span>
          </button>
        </div>
      </div>

      {/* Quick Additive Adjustments */}
      <div className="border-t border-white/[0.06] pt-4">
        <div className="mb-2.5 flex items-center justify-between">
          <span className="text-xs font-medium text-[#9ea9c4]">ปรับค่าพลังด่วน</span>
          <button
            type="button"
            onClick={() => setShowManualSliders((v) => !v)}
            className="inline-flex items-center gap-1 text-xs font-medium text-[#a7d8ff] hover:text-white transition-colors"
          >
            <Sliders className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{showManualSliders ? 'ซ่อนแถบเลื่อน' : 'ปรับละเอียด'}</span>
          </button>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => onQuickDelta('fullness', 40, 'เติมมื้ออาหาร (+40% ความอิ่ม)')}
            className="min-h-[44px] rounded-2xl border border-[#ffb5a7]/20 bg-[#ffb5a7]/[0.07] px-3 py-2 text-xs font-medium text-[#ffd8d0] transition-colors hover:bg-[#ffb5a7]/[0.14] active:scale-[0.98]"
          >
            +40% ความอิ่ม
          </button>
          <button
            type="button"
            onClick={() => onQuickDelta('fullness', 15, 'กินขนมรองท้อง (+15% ความอิ่ม)')}
            className="min-h-[44px] rounded-2xl border border-[#ffd6a5]/20 bg-[#ffd6a5]/[0.07] px-3 py-2 text-xs font-medium text-[#ffe8cc] transition-colors hover:bg-[#ffd6a5]/[0.14] active:scale-[0.98]"
          >
            +15% ขนม
          </button>
          <button
            type="button"
            onClick={() => onQuickDelta('energy', 25, 'งีบพักเติมพลัง (+25% พลังงาน)')}
            className="min-h-[44px] rounded-2xl border border-[#a8e6cf]/20 bg-[#a8e6cf]/[0.07] px-3 py-2 text-xs font-medium text-[#cdf6e7] transition-colors hover:bg-[#a8e6cf]/[0.14] active:scale-[0.98]"
          >
            +25% พลังงาน
          </button>
          <button
            type="button"
            onClick={() => onQuickDelta('energy', -15, 'ใช้พลังงานหนัก (-15% พลังงาน)')}
            className="min-h-[44px] rounded-2xl border border-white/10 bg-white/[0.04] px-3 py-2 text-xs font-medium text-[#c5cee3] transition-colors hover:bg-white/[0.09] active:scale-[0.98]"
          >
            -15% พลังงาน
          </button>
        </div>

        {showManualSliders && (
          <div className="mt-3.5 space-y-3 rounded-2xl bg-white/[0.03] p-3.5">
            <div>
              <div className="mb-1.5 flex justify-between text-xs">
                <span className="text-[#ffd8d0]">ความอิ่ม</span>
                <span className="font-semibold tabular-nums text-[#ffb5a7]">{draftFullness}%</span>
              </div>
              <input
                type="range"
                min={0}
                max={100}
                value={draftFullness}
                onChange={(e) => setDraftFullness(Number(e.target.value))}
                className="pastel-slider w-full accent-[#ffb5a7]"
              />
            </div>

            <div>
              <div className="mb-1.5 flex justify-between text-xs">
                <span className="text-[#cdf6e7]">พลังงาน</span>
                <span className="font-semibold tabular-nums text-[#a8e6cf]">{draftEnergy}%</span>
              </div>
              <input
                type="range"
                min={0}
                max={100}
                value={draftEnergy}
                onChange={(e) => setDraftEnergy(Number(e.target.value))}
                className="pastel-slider w-full accent-[#a8e6cf]"
              />
            </div>

            <button
              type="button"
              onClick={() => onSetStatsExact(draftFullness, draftEnergy)}
              className="min-h-[44px] w-full rounded-2xl bg-white/12 py-2 text-xs font-semibold text-white transition-colors hover:bg-white/18 active:scale-[0.98]"
            >
              บันทึกค่าความอิ่มและพลังงาน
            </button>
          </div>
        )}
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

      {/* Toggles: Freeze Decay & Caffeine */}
      <div className="border-t border-white/[0.06] pt-4 space-y-2.5">
        <button
          type="button"
          role="switch"
          aria-checked={status.isFrozen}
          onClick={onToggleFreeze}
          className="flex min-h-[52px] w-full items-center justify-between gap-3 rounded-2xl border border-white/[0.08] bg-white/[0.03] px-3.5 py-2.5 text-left transition-colors hover:bg-white/[0.06]"
        >
          <div className="flex items-center gap-2.5">
            <Snowflake className="h-4 w-4 text-[#a7d8ff]" aria-hidden="true" />
            <div>
              <span className="block text-xs font-semibold text-white">
                แช่แข็งสถานะ (หยุดลดอัตโนมัติ)
              </span>
              <span className="block text-[11px] text-[#8994ae]">
                คงค่าความอิ่มและพลังงานไว้ชั่วคราว
              </span>
            </div>
          </div>
          <span
            className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors ${
              status.isFrozen ? 'bg-[#a7d8ff]' : 'bg-white/15'
            }`}
          >
            <span
              className={`inline-block h-4 w-4 rounded-full bg-[#0f121d] transition-transform ${
                status.isFrozen ? 'translate-x-6' : 'translate-x-1'
              }`}
            />
          </span>
        </button>

        <button
          type="button"
          role="switch"
          aria-checked={computed.isCaffeineActive}
          onClick={onToggleCaffeine}
          className="flex min-h-[52px] w-full items-center justify-between gap-3 rounded-2xl border border-white/[0.08] bg-white/[0.03] px-3.5 py-2.5 text-left transition-colors hover:bg-white/[0.06]"
        >
          <div className="flex items-center gap-2.5">
            <Coffee className="h-4 w-4 text-[#ffe5a5]" aria-hidden="true" />
            <div>
              <span className="block text-xs font-semibold text-white">
                บัฟคาเฟอีน ☕ (2 ชั่วโมง)
              </span>
              <span className="block text-[11px] text-[#8994ae]">
                หยุดการลดลงของพลังงานชั่วคราว
              </span>
            </div>
          </div>
          <span
            className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors ${
              computed.isCaffeineActive ? 'bg-[#ffe5a5]' : 'bg-white/15'
            }`}
          >
            <span
              className={`inline-block h-4 w-4 rounded-full bg-[#0f121d] transition-transform ${
                computed.isCaffeineActive ? 'translate-x-6' : 'translate-x-1'
              }`}
            />
          </span>
        </button>

        {isDemoMode && onResetDemo && (
          <button
            type="button"
            onClick={onResetDemo}
            className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-2xl border border-white/[0.07] bg-transparent px-3 py-2 text-xs text-[#919cb6] transition-colors hover:bg-white/[0.04] hover:text-white"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>รีเซ็ตข้อมูลโหมดทดลองเป็นค่าเริ่มต้น</span>
          </button>
        )}
      </div>
    </motion.section>
  );
};
