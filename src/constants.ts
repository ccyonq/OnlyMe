import type { FeedFilter, TimelineCategory } from './types';

export const APP_VERSION = '2.0.0';

export const DEMO_PIN = '1234';

export const TIMELINE_WINDOW_MS = 24 * 60 * 60 * 1000; // เก็บประวัติ 24 ชั่วโมงล่าสุด

export const PROFILE_AVATAR_SRC = './src/assets/images/onlyme_avatar_1795914599182.jpg';
export const PROFILE_COVER_SRC = './src/assets/images/onlyme_cover_nightdesk_1796066539796.jpg';

export const PRESET_STATUSES = [
  'กำลังพัฒนาแอป 💻',
  'กำลังทำงาน ✍️',
  'กำลังกินข้าวเที่ยง 🍜',
  'กำลังพักผ่อน 🛋️',
  'กำลังฟังเพลง 🎧',
  'กำลังเดินทาง 🚆',
  'กำลังออกกำลังกาย 🏃',
  'กำลังนอนหลับ 💤',
] as const;

export const PRESET_MOODS = [
  '😊 อารมณ์ดี',
  '🔥 โฟกัสสุดๆ',
  '😌 ผ่อนคลาย',
  '☕ ตื่นตัว',
  '🫠 เหนื่อยล้า',
  '🎧 อินกับเพลง',
  '😴 ง่วงนอน',
  '💭 คิดเรื่อยเปื่อย',
] as const;

export const CATEGORY_LABELS: Record<TimelineCategory, string> = {
  status: 'อัปเดตสถานะ',
  routine: 'กิจวัตรประจำวัน',
  food: 'มื้ออาหาร',
  caffeine: 'กาแฟและเครื่องดื่ม',
  sleep: 'การพักผ่อน',
  energy: 'พลังงาน',
};

export const FEED_FILTER_TABS: ReadonlyArray<{ id: FeedFilter; label: string }> = [
  { id: 'all', label: 'โพสต์ทั้งหมด' },
  { id: 'status', label: 'สถานะและอารมณ์' },
  { id: 'routine', label: 'กิจวัตร' },
  { id: 'food', label: 'อาหารและกาแฟ' },
];
