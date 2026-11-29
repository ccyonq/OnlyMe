import React from 'react';
import { motion } from 'motion/react';
import { Snowflake, Sparkles } from 'lucide-react';
import type { BuffTone, ComputedStats, StatusDoc } from '../types';
import { formatRelativeThaiTime } from '../utils/statusMath';

interface StatBarsCardProps {
  status: StatusDoc;
  computed: ComputedStats;
  now: number;
}

const BUFF_STYLES: Record<BuffTone, string> = {
  coral: 'border-[#ffb5a7]/30 bg-[#ffb5a7]/[0.12] text-[#ffd7cf]',
  peach: 'border-[#ffd6a5]/30 bg-[#ffd6a5]/[0.12] text-[#ffe9cc]',
  mint: 'border-[#a8e6cf]/30 bg-[#a8e6cf]/[0.12] text-[#cff6e7]',
  lavender: 'border-[#d5c6ff]/30 bg-[#d5c6ff]/[0.12] text-[#ece5ff]',
  blue: 'border-[#a7d8ff]/30 bg-[#a7d8ff]/[0.12] text-[#d9efff]',
  amber: 'border-[#ffe5a5]/30 bg-[#ffe5a5]/[0.12] text-[#fff1cb]',
};

export const StatBarsCard: React.FC<StatBarsCardProps> = ({ status, computed, now }) => {
  const lastUpdatedText = formatRelativeThaiTime(status.lastUpdated, now);

  const energyRateNote = computed.isFrozenEffective
    ? 'แช่แข็งชั่วคราว'
    : computed.isSleepingEffective
      ? 'ฟื้นฟู +12%/ชม.'
      : computed.isCaffeineActive
        ? 'หยุดลด (คาเฟอีน)'
        : '-6%/ชม.';

  const fullnessRateNote = computed.isFrozenEffective ? 'แช่แข็งชั่วคราว' : '-8%/ชม.';

  return (
    <motion.section
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: 0.04, ease: [0.16, 1, 0.3, 1] }}
      aria-label="แถบสถานะพลังชีวิต"
      className="glass-surface rounded-3xl p-5 space-y-5"
    >
      {/* ความอิ่ม (Fullness) */}
      <div>
        <div className="mb-2 flex items-baseline justify-between gap-2">
          <div className="flex items-baseline gap-2">
            <span className="font-display text-sm font-semibold text-[#ffe0d8]">ความอิ่ม</span>
            <span className="text-[11px] text-[#8b95af]">{fullnessRateNote}</span>
          </div>
          <span className="font-display text-lg font-semibold tabular-nums text-[#ffb5a7]">
            {computed.fullness}%
          </span>
        </div>

        <div
          role="progressbar"
          aria-label="ความอิ่ม"
          aria-valuenow={computed.fullness}
          aria-valuemin={0}
          aria-valuemax={100}
          className="h-3.5 w-full overflow-hidden rounded-full bg-white/[0.06] p-0.5"
        >
          <div
            style={{ width: `${computed.fullness}%` }}
            className="h-full rounded-full bg-gradient-to-r from-[#ffb5a7] via-[#ffc5b3] to-[#ffd6a5] transition-[width] duration-700 ease-out shadow-[0_0_16px_rgba(255,181,167,0.35)]"
          />
        </div>
      </div>

      {/* พลังงาน (Energy) */}
      <div>
        <div className="mb-2 flex items-baseline justify-between gap-2">
          <div className="flex items-baseline gap-2">
            <span className="font-display text-sm font-semibold text-[#d3f7e8]">พลังงาน</span>
            <span className="text-[11px] text-[#8b95af]">{energyRateNote}</span>
          </div>
          <span className="font-display text-lg font-semibold tabular-nums text-[#a8e6cf]">
            {computed.energy}%
          </span>
        </div>

        <div
          role="progressbar"
          aria-label="พลังงาน"
          aria-valuenow={computed.energy}
          aria-valuemin={0}
          aria-valuemax={100}
          className="h-3.5 w-full overflow-hidden rounded-full bg-white/[0.06] p-0.5"
        >
          <div
            style={{ width: `${computed.energy}%` }}
            className="h-full rounded-full bg-gradient-to-r from-[#a8e6cf] via-[#98e8d4] to-[#8ad8dc] transition-[width] duration-700 ease-out shadow-[0_0_16px_rgba(168,230,207,0.35)]"
          />
        </div>
      </div>

      {/* Last Updated & Frozen Notice */}
      <div className="space-y-2.5 pt-0.5">
        <div className="flex items-center justify-between text-xs text-[#8791ab]">
          <span>อัปเดตล่าสุด: {lastUpdatedText}</span>
          <span className="tabular-nums text-[11px] text-[#6d7791]">คำนวณอัตโนมัติ</span>
        </div>

        {computed.isFrozenEffective && (
          <div
            role="status"
            className="flex items-center gap-2.5 rounded-2xl border border-[#a7d8ff]/22 bg-[#a7d8ff]/[0.08] px-3.5 py-2.5 text-xs text-[#d6eeff]"
          >
            <Snowflake className="h-4 w-4 shrink-0 text-[#a7d8ff]" aria-hidden="true" />
            <div className="leading-relaxed">
              <span className="font-medium text-white">ระบบแช่แข็งสถานะ (Status Frozen)</span>
              <span className="block text-[11px] text-[#b4cce3]">
                {computed.isAutoFrozen
                  ? 'ไม่มีการอัปเดตนานเกิน 18 ชม. ระบบจึงหยุดลดค่าพลังชั่วคราว'
                  : 'ผู้ดูแลเปิดโหมดหยุดลดค่าสถานะไว้ชั่วคราว'}
              </span>
            </div>
          </div>
        )}
      </div>

      {/* สถานะพิเศษ (Automatic Buffs & Debuffs) */}
      <div className="border-t border-white/[0.06] pt-4">
        <div className="mb-2.5 flex items-center gap-1.5 text-xs font-medium text-[#95a0ba]">
          <Sparkles className="h-3.5 w-3.5 text-[#d5c6ff]" aria-hidden="true" />
          <span>สถานะพิเศษ</span>
        </div>

        {computed.buffs.length > 0 ? (
          <div className="flex flex-wrap gap-2">
            {computed.buffs.map((buff) => (
              <span
                key={buff.id}
                className={`inline-flex items-center gap-1.5 rounded-2xl border px-3 py-1.5 text-xs font-medium ${BUFF_STYLES[buff.tone]}`}
              >
                <span>{buff.label}</span>
                {buff.detail && (
                  <span className="text-[11px] opacity-80 tabular-nums">· {buff.detail}</span>
                )}
              </span>
            ))}
          </div>
        ) : (
          <p className="text-xs text-[#7e88a3]">สมดุลปกติ ไม่มีบัฟหรือดีบัฟพิเศษในตอนนี้</p>
        )}
      </div>
    </motion.section>
  );
};
