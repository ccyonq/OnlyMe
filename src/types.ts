export type TimelineCategory = 'routine' | 'food' | 'energy' | 'status' | 'sleep' | 'caffeine';

export interface TimelineEvent {
  id: string;
  timestamp: number;
  text: string;
  category: TimelineCategory;
}

export interface StatusDoc {
  currentlyDoing: string;
  mood: string;
  fullness: number; // 0-100 ณ เวลา lastUpdated
  energy: number; // 0-100 ณ เวลา lastUpdated
  lastUpdated: number; // Unix timestamp (ms)
  statusUpdatedAt: number; // Unix timestamp (ms) ของสถานะกำลังทำอะไรอยู่
  isSleeping: boolean;
  sleepStartedAt: number | null;
  hasCaffeine: boolean;
  caffeineUntil: number | null; // Unix timestamp (ms) ที่หมดฤทธิ์คาเฟอีน
  isFrozen: boolean;
  dailyBoosts: number;
  boostDate: string; // YYYY-MM-DD (local)
  timeline: TimelineEvent[];
}

export type BuffTone = 'coral' | 'peach' | 'mint' | 'lavender' | 'blue' | 'amber';

export interface ActiveBuff {
  id: string;
  label: string;
  detail?: string;
  tone: BuffTone;
}

export interface ComputedStats {
  fullness: number;
  energy: number;
  elapsedHours: number;
  isFrozenEffective: boolean;
  isAutoFrozen: boolean;
  isSleepingEffective: boolean;
  isCaffeineActive: boolean;
  caffeineRemainingMs: number;
  buffs: ActiveBuff[];
}

export interface VersionInfo {
  version: string;
  notes?: string;
}
