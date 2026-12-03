import { TIMELINE_WINDOW_MS } from '../constants';
import type { FeedFilter, TimelineEvent } from '../types';

export function getTodayDateKey(now: number = Date.now()): string {
  const d = new Date(now);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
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

export function filterLast24Hours(
  events: TimelineEvent[],
  now: number = Date.now()
): TimelineEvent[] {
  const cutoff = now - TIMELINE_WINDOW_MS;
  return [...events]
    .filter((ev) => ev && typeof ev.timestamp === 'number' && ev.timestamp >= cutoff)
    .sort((a, b) => b.timestamp - a.timestamp);
}

export function filterTimelineByTab(
  events: TimelineEvent[],
  filter: FeedFilter
): TimelineEvent[] {
  if (filter === 'all') return events;
  if (filter === 'status') {
    return events.filter((ev) => ev.category === 'status');
  }
  if (filter === 'routine') {
    return events.filter(
      (ev) => ev.category === 'routine' || ev.category === 'sleep' || ev.category === 'energy'
    );
  }
  return events.filter((ev) => ev.category === 'food' || ev.category === 'caffeine');
}

export function formatHistoryText(raw: string): string {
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
    .replace(
      /\s*\((?:[+-]?\d+%[^)]*|.*คาเฟอีน[^)]*|2\s*ชม\.|เริ่มฟื้นฟูพลังงานอัตโนมัติ)\)\s*$/u,
      ''
    )
    .trim();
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
