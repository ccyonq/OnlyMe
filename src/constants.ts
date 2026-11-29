export const APP_VERSION = '1.0.0';

export const DEMO_PIN = '1234';

// อัตราการลดลงและฟื้นฟูต่อชั่วโมง (Dynamic Auto-Decay / Regeneration)
export const FULLNESS_DECAY_PER_HOUR = 8; // -8% ต่อชั่วโมง
export const ENERGY_DECAY_PER_HOUR = 6; // -6% ต่อชั่วโมง
export const SLEEP_ENERGY_REGEN_PER_HOUR = 12; // +12% ต่อชั่วโมงขณะหลับ
export const CAFFEINE_DURATION_MS = 2 * 60 * 60 * 1000; // 2 ชั่วโมง
export const AUTO_FREEZE_HOURS = 18; // แช่แข็งอัตโนมัติหากไม่อัปเดตเกิน 18 ชม.
export const TIMELINE_WINDOW_MS = 24 * 60 * 60 * 1000; // เก็บประวัติ 24 ชั่วโมงล่าสุด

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
