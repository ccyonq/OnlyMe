import {
  AUTO_FREEZE_HOURS,
  ENERGY_DECAY_PER_HOUR,
  FULLNESS_DECAY_PER_HOUR,
  SLEEP_ENERGY_REGEN_PER_HOUR,
  TIMELINE_WINDOW_MS,
} from '../constants';
import type { ActiveBuff, ComputedStats, StatusDoc, TimelineEvent } from '../types';

export function clampPercent(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.max(0, Math.min(100, Math.round(value)));
}

export function getTodayDateKey(now: number = Date.now()): string {
  const d = new Date(now);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function isSleepingStatusText(text: string): boolean {
  const trimmed = (text || '').trim();
  if (!trimmed || trimmed.includes('ตื่นนอน')) return false;
  return /นอนหลับ|เข้านอน|หลับอยู่/.test(trimmed) || trimmed === 'กำลังพักผ่อน 💤';
}

/**
 * คำนวณค่าความอิ่มและพลังงานแบบเรียลไทม์ฝั่ง Client (Zero-server cost)
 * - ความอิ่มลดลง -8% ต่อชั่วโมง (หยุดเมื่อแช่แข็ง)
 * - พลังงานลดลง -6% ต่อชั่วโมง (ฟื้นฟู +12%/ชม. ขณะหลับ, หยุดลดระหว่างมีบัฟคาเฟอีน)
 * - แช่แข็งอัตโนมัติหากไม่อัปเดตเกิน 18 ชั่วโมง เพื่อไม่ให้หลอดค้างที่ 0% เมื่อเจ้าของออฟไลน์หลายวัน
 */
export function computeLiveStats(doc: StatusDoc, now: number = Date.now()): ComputedStats {
  const elapsedMs = Math.max(0, now - doc.lastUpdated);
  const elapsedHours = elapsedMs / (1000 * 60 * 60);

  const isAutoFrozen = !doc.isFrozen && elapsedHours >= AUTO_FREEZE_HOURS;
  const isFrozenEffective = doc.isFrozen || isAutoFrozen;
  const isSleepingEffective = doc.isSleeping || isSleepingStatusText(doc.currentlyDoing);

  const caffeineRemainingMs =
    doc.hasCaffeine && doc.caffeineUntil ? Math.max(0, doc.caffeineUntil - now) : 0;
  const isCaffeineActive = caffeineRemainingMs > 0;

  let currentFullness = doc.fullness;
  let currentEnergy = doc.energy;

  if (!isFrozenEffective) {
    // Fullness decay: currentValue = lastValue - (decayRate * elapsedHours)
    currentFullness = clampPercent(doc.fullness - FULLNESS_DECAY_PER_HOUR * elapsedHours);

    if (isSleepingEffective) {
      // Sleep reverses energy decay into regeneration
      currentEnergy = clampPercent(doc.energy + SLEEP_ENERGY_REGEN_PER_HOUR * elapsedHours);
    } else if (doc.hasCaffeine && doc.caffeineUntil && doc.caffeineUntil > doc.lastUpdated) {
      // Only decay energy during elapsed time AFTER caffeine expires
      const uncaffeinatedStart = Math.max(doc.lastUpdated, doc.caffeineUntil);
      const uncaffeinatedHours = Math.max(0, now - uncaffeinatedStart) / (1000 * 60 * 60);
      currentEnergy = clampPercent(doc.energy - ENERGY_DECAY_PER_HOUR * uncaffeinatedHours);
    } else {
      currentEnergy = clampPercent(doc.energy - ENERGY_DECAY_PER_HOUR * elapsedHours);
    }
  } else {
    currentFullness = clampPercent(doc.fullness);
    currentEnergy = clampPercent(doc.energy);
  }

  const buffs: ActiveBuff[] = [];

  if (isSleepingEffective) {
    buffs.push({
      id: 'sleeping',
      label: '💤 อยู่ในนิทรา',
      detail: 'กำลังฟื้นฟูพลังงาน',
      tone: 'blue',
    });
  }

  if (isCaffeineActive) {
    const mins = Math.ceil(caffeineRemainingMs / 60000);
    const hrs = Math.floor(mins / 60);
    const remMins = mins % 60;
    const remText = hrs > 0 ? `${hrs} ชม.${remMins > 0 ? ` ${remMins} น.` : ''}` : `${remMins} นาที`;
    buffs.push({
      id: 'caffeine',
      label: '☕ ได้รับคาเฟอีน',
      detail: `หยุดลดพลังงาน ${remText}`,
      tone: 'amber',
    });
  }

  if (currentFullness < 25) {
    buffs.push({
      id: 'hungry',
      label: '💢 หิวตาลาย',
      tone: 'coral',
    });
  } else if (currentFullness > 80) {
    buffs.push({
      id: 'well-fed',
      label: '😋 อิ่มสบาย',
      tone: 'peach',
    });
  }

  if (!isSleepingEffective) {
    if (currentEnergy < 30) {
      buffs.push({
        id: 'tired',
        label: '🥱 เริ่มล้า',
        tone: 'lavender',
      });
    } else if (currentEnergy > 85) {
      buffs.push({
        id: 'energized',
        label: '⚡ ฟิตจัด',
        tone: 'mint',
      });
    }
  }

  return {
    fullness: currentFullness,
    energy: currentEnergy,
    elapsedHours,
    isFrozenEffective,
    isAutoFrozen,
    isSleepingEffective,
    isCaffeineActive,
    caffeineRemainingMs,
    buffs,
  };
}

export function formatRelativeThaiTime(timestamp: number, now: number = Date.now()): string {
  const diffMs = Math.max(0, now - timestamp);
  const diffSec = Math.floor(diffMs / 1000);
  const diffMin = Math.floor(diffSec / 60);
  const diffHr = Math.floor(diffMin / 60);
  const diffDay = Math.floor(diffHr / 24);

  if (diffSec < 45) return 'เมื่อสักครู่';
  if (diffMin < 60) return `${diffMin} นาทีที่แล้ว`;
  if (diffHr < 24) return `${diffHr} ชม. ที่แล้ว`;
  return `${diffDay} วันที่แล้ว`;
}

export function formatThaiClock(timestamp: number): string {
  const d = new Date(timestamp);
  const hh = String(d.getHours()).padStart(2, '0');
  const mm = String(d.getMinutes()).padStart(2, '0');
  return `${hh}:${mm} น.`;
}

export function filterLast24Hours(events: TimelineEvent[], now: number = Date.now()): TimelineEvent[] {
  const cutoff = now - TIMELINE_WINDOW_MS;
  return [...events]
    .filter((ev) => ev && typeof ev.timestamp === 'number' && ev.timestamp >= cutoff)
    .sort((a, b) => b.timestamp - a.timestamp);
}

export function isNewerVersion(remote: string, current: string): boolean {
  const parse = (v: string) =>
    v
      .replace(/^v/i, '')
      .split('.')
      .map((n) => parseInt(n, 10) || 0);

  const r = parse(remote);
  const c = parse(current);
  const maxLen = Math.max(r.length, c.length);

  for (let i = 0; i < maxLen; i++) {
    const rv = r[i] ?? 0;
    const cv = c[i] ?? 0;
    if (rv > cv) return true;
    if (rv < cv) return false;
  }
  return false;
}
