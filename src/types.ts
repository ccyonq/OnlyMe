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
  statusUpdatedAt: number; // Unix timestamp (ms)
  dailyBoosts: number;
  boostDate: string; // YYYY-MM-DD (local)
  timeline: TimelineEvent[];
  isMaintenance?: boolean;
}

export interface VersionInfo {
  version: string;
  notes?: string;
}
