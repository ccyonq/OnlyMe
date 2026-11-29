import { useCallback, useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { CAFFEINE_DURATION_MS } from './constants';
import {
  createInitialDemoStatus,
  incrementDailyBoost,
  isFirebaseConfigured,
  loginAdmin,
  logoutAdmin,
  resetDemoData,
  saveStatus,
  subscribeAuth,
  subscribeStatus,
} from './firebase';
import type { StatusDoc, TimelineCategory, TimelineEvent } from './types';
import {
  clampPercent,
  computeLiveStats,
  filterLast24Hours,
  isSleepingStatusText,
} from './utils/statusMath';
import { useVersionChecker } from './hooks/useVersionChecker';
import { DemoBanner } from './components/DemoBanner';
import { HeaderBar } from './components/HeaderBar';
import { StatusHeroCard } from './components/StatusHeroCard';
import { StatBarsCard } from './components/StatBarsCard';
import { BoostButton } from './components/BoostButton';
import { AdminPanel } from './components/AdminPanel';
import { TimelineFeed } from './components/TimelineFeed';
import { AdminLoginModal } from './components/AdminLoginModal';
import { UpdateDialog } from './components/UpdateDialog';
import { OfflineIndicator } from './components/OfflineIndicator';
import { Footer } from './components/Footer';

function appendEvent(
  existing: TimelineEvent[],
  text: string,
  category: TimelineCategory,
  now: number
): TimelineEvent[] {
  const entry: TimelineEvent = {
    id: `${now}-${Math.random().toString(36).slice(2, 7)}`,
    timestamp: now,
    text,
    category,
  };
  return filterLast24Hours([entry, ...existing], now).slice(0, 40);
}

export default function App() {
  const [status, setStatus] = useState<StatusDoc>(() => createInitialDemoStatus());
  const [isAdmin, setIsAdmin] = useState(false);
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [showDemoBanner, setShowDemoBanner] = useState(!isFirebaseConfigured);
  const [now, setNow] = useState(() => Date.now());
  const [toast, setToast] = useState<string | null>(null);

  const {
    availableUpdate,
    isChecking,
    checkMessage,
    isUpdating,
    checkForUpdate,
    applyUpdate,
    dismissUpdate,
  } = useVersionChecker();

  // Subscribe to real-time status (Firestore or Local Demo Mode)
  useEffect(() => {
    const unsub = subscribeStatus((nextDoc) => {
      setStatus(nextDoc);
    });
    return unsub;
  }, []);

  // Subscribe to admin authentication state
  useEffect(() => {
    const unsub = subscribeAuth((loggedIn) => {
      setIsAdmin(loggedIn);
    });
    return unsub;
  }, []);

  // Live local clock tick every 15 seconds for zero-server-cost auto-decay & timestamps
  useEffect(() => {
    const timer = window.setInterval(() => {
      setNow(Date.now());
    }, 15_000);
    return () => window.clearInterval(timer);
  }, []);

  const showToast = useCallback((message: string) => {
    setToast(message);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 2600);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const computed = useMemo(() => computeLiveStats(status, now), [status, now]);
  const recentTimeline = useMemo(
    () => filterLast24Hours(status.timeline, now),
    [status.timeline, now]
  );

  const commitUpdate = useCallback(
    async (
      updater: (
        current: StatusDoc,
        currentComputed: ReturnType<typeof computeLiveStats>,
        timestamp: number
      ) => StatusDoc,
      feedback?: string
    ) => {
      const timestamp = Date.now();
      const liveComputed = computeLiveStats(status, timestamp);
      const next = updater(status, liveComputed, timestamp);
      setNow(timestamp);
      setStatus(next);
      try {
        await saveStatus(next);
        if (feedback) showToast(feedback);
      } catch {
        showToast('บันทึกข้อมูลไม่สำเร็จ กรุณาลองใหม่อีกครั้ง');
      }
    },
    [status, showToast]
  );

  // Public action: Send Boost
  const handleBoost = useCallback(async () => {
    try {
      await incrementDailyBoost(status);
      showToast('ส่งกำลังใจเรียบร้อยแล้ว ขอบคุณนะ ❤️');
    } catch {
      showToast('ไม่สามารถส่งกำลังใจได้ในขณะนี้');
    }
  }, [status, showToast]);

  // Admin Login / Header Lock Button
  const handleHeaderAuthClick = () => {
    if (isAdmin) {
      const panel = document.getElementById('admin-panel-section');
      panel?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      return;
    }
    setShowLoginModal(true);
  };

  const handleLogin = async (credentials?: { pin?: string }) => {
    await loginAdmin(credentials);
    showToast('เข้าสู่โหมดผู้ดูแลเรียบร้อยแล้ว');
  };

  const handleLogout = async () => {
    await logoutAdmin();
    showToast('ออกจากระบบผู้ดูแลแล้ว');
  };

  // --- 1-Tap Routines ---

  const handleRoutineWakeUp = () => {
    void commitUpdate(
      (curr, live, ts) => {
        // คำนวณพลังงานที่ฟื้นฟูจากเวลาที่หลับ หรือเติมให้สดชื่นอย่างน้อย +20% หากเพิ่งกด
        const sleptHours =
          curr.isSleeping && curr.sleepStartedAt
            ? Math.max(0, (ts - curr.sleepStartedAt) / (1000 * 60 * 60))
            : 0;
        const baseEnergy = live.energy;
        const wakeBonus = sleptHours >= 0.5 ? 0 : 20;
        const nextEnergy = clampPercent(Math.max(baseEnergy + wakeBonus, sleptHours >= 6 ? 95 : baseEnergy));
        const gained = Math.max(0, nextEnergy - curr.energy);
        const logText =
          gained > 0
            ? `ตื่นนอน ☀️ (+${gained}% พลังงาน)`
            : 'ตื่นนอน ☀️';

        return {
          ...curr,
          currentlyDoing: 'กำลังเริ่มต้นวันใหม่ ☀️',
          mood: '😊 อารมณ์ดี',
          fullness: live.fullness,
          energy: nextEnergy,
          isSleeping: false,
          sleepStartedAt: null,
          isFrozen: false,
          lastUpdated: ts,
          statusUpdatedAt: ts,
          timeline: appendEvent(curr.timeline, logText, 'routine', ts),
        };
      },
      'อรุณสวัสดิ์! อัปเดตสถานะตื่นนอนแล้ว ☀️'
    );
  };

  const handleRoutineLunch = () => {
    void commitUpdate(
      (curr, live, ts) => {
        const nextFullness = clampPercent(live.fullness + 40);
        return {
          ...curr,
          currentlyDoing: 'กำลังกินข้าวเที่ยง 🍜',
          fullness: nextFullness,
          energy: live.energy,
          isSleeping: false,
          sleepStartedAt: null,
          lastUpdated: ts,
          statusUpdatedAt: ts,
          timeline: appendEvent(curr.timeline, 'กินข้าวเที่ยง 🍜 (+40% ความอิ่ม)', 'food', ts),
        };
      },
      'บันทึกมื้อเที่ยงเรียบร้อย (+40% ความอิ่ม) 🍜'
    );
  };

  const handleRoutineCoffee = () => {
    void commitUpdate(
      (curr, live, ts) => ({
        ...curr,
        fullness: live.fullness,
        energy: live.energy,
        hasCaffeine: true,
        caffeineUntil: ts + CAFFEINE_DURATION_MS,
        isSleeping: false,
        sleepStartedAt: null,
        lastUpdated: ts,
        timeline: appendEvent(
          curr.timeline,
          'กินกาแฟ ☕ (คาเฟอีน 2 ชม.)',
          'caffeine',
          ts
        ),
      }),
      'เปิดบัฟคาเฟอีน 2 ชม. แล้ว ☕'
    );
  };

  const handleRoutineSleep = () => {
    void commitUpdate(
      (curr, live, ts) => ({
        ...curr,
        currentlyDoing: 'กำลังพักผ่อน 💤',
        mood: '😴 ง่วงนอน',
        fullness: live.fullness,
        energy: live.energy,
        isSleeping: true,
        sleepStartedAt: curr.isSleeping && curr.sleepStartedAt ? curr.sleepStartedAt : ts,
        hasCaffeine: false,
        caffeineUntil: null,
        isFrozen: false,
        lastUpdated: ts,
        statusUpdatedAt: ts,
        timeline: appendEvent(curr.timeline, 'เข้านอน 💤', 'sleep', ts),
      }),
      'เปิดโหมดเข้านอนแล้ว ฝันดีนะ 💤'
    );
  };

  // --- Manual Controls ---

  const handleQuickDelta = (field: 'fullness' | 'energy', delta: number, logLabel: string) => {
    void commitUpdate(
      (curr, live, ts) => ({
        ...curr,
        fullness: field === 'fullness' ? clampPercent(live.fullness + delta) : live.fullness,
        energy: field === 'energy' ? clampPercent(live.energy + delta) : live.energy,
        lastUpdated: ts,
        timeline: appendEvent(
          curr.timeline,
          logLabel,
          field === 'fullness' ? 'food' : 'energy',
          ts
        ),
      }),
      `อัปเดต${field === 'fullness' ? 'ความอิ่ม' : 'พลังงาน'}เรียบร้อย`
    );
  };

  const handleSetStatsExact = (fullness: number, energy: number) => {
    void commitUpdate(
      (curr, _live, ts) => ({
        ...curr,
        fullness: clampPercent(fullness),
        energy: clampPercent(energy),
        lastUpdated: ts,
        timeline: appendEvent(
          curr.timeline,
          `ความอิ่ม ${clampPercent(fullness)}% · พลังงาน ${clampPercent(energy)}%`,
          'energy',
          ts
        ),
      }),
      'บันทึกค่าความอิ่มและพลังงานแล้ว'
    );
  };

  const handleUpdateStatusText = (nextStatus: string) => {
    const nextSleeping = isSleepingStatusText(nextStatus);
    void commitUpdate(
      (curr, live, ts) => ({
        ...curr,
        currentlyDoing: nextStatus,
        fullness: live.fullness,
        energy: live.energy,
        isSleeping: nextSleeping,
        sleepStartedAt: nextSleeping
          ? curr.isSleeping && curr.sleepStartedAt
            ? curr.sleepStartedAt
            : ts
          : null,
        hasCaffeine: nextSleeping ? false : curr.hasCaffeine,
        caffeineUntil: nextSleeping ? null : curr.caffeineUntil,
        isFrozen: nextSleeping ? false : curr.isFrozen,
        lastUpdated: ts,
        statusUpdatedAt: ts,
        timeline: appendEvent(curr.timeline, nextStatus, 'status', ts),
      }),
      nextSleeping ? 'เปิดโหมดพักผ่อนและฟื้นฟูพลังงานแล้ว 💤' : 'อัปเดตสถานะเรียบร้อยแล้ว'
    );
  };

  const handleUpdateMood = (nextMood: string) => {
    void commitUpdate(
      (curr, live, ts) => ({
        ...curr,
        mood: nextMood,
        fullness: live.fullness,
        energy: live.energy,
        lastUpdated: ts,
        timeline: appendEvent(curr.timeline, nextMood, 'status', ts),
      }),
      'อัปเดตอารมณ์เรียบร้อยแล้ว'
    );
  };

  const handleToggleFreeze = () => {
    void commitUpdate(
      (curr, live, ts) => {
        const nextFrozen = !curr.isFrozen;
        return {
          ...curr,
          fullness: live.fullness,
          energy: live.energy,
          isFrozen: nextFrozen,
          lastUpdated: ts,
          timeline: appendEvent(
            curr.timeline,
            nextFrozen ? 'แช่แข็งสถานะ ❄️' : 'ยกเลิกแช่แข็งสถานะ',
            'status',
            ts
          ),
        };
      },
      status.isFrozen ? 'ยกเลิกการแช่แข็งสถานะแล้ว' : 'เปิดระบบแช่แข็งสถานะแล้ว ❄️'
    );
  };

  const handleToggleCaffeine = () => {
    void commitUpdate(
      (curr, live, ts) => {
        const nextActive = !live.isCaffeineActive;
        return {
          ...curr,
          fullness: live.fullness,
          energy: live.energy,
          hasCaffeine: nextActive,
          caffeineUntil: nextActive ? ts + CAFFEINE_DURATION_MS : null,
          lastUpdated: ts,
          timeline: appendEvent(
            curr.timeline,
            nextActive ? 'ได้รับคาเฟอีน ☕ (2 ชม.)' : 'ปิดบัฟคาเฟอีน',
            'caffeine',
            ts
          ),
        };
      },
      computed.isCaffeineActive ? 'ปิดบัฟคาเฟอีนแล้ว' : 'เปิดบัฟคาเฟอีน 2 ชม. แล้ว ☕'
    );
  };

  const handleResetDemo = () => {
    const fresh = resetDemoData();
    if (fresh) {
      setStatus(fresh);
      setNow(Date.now());
      showToast('รีเซ็ตข้อมูลทดลองเรียบร้อยแล้ว');
    }
  };

  const handleDeleteTimelineEvent = (eventId: string) => {
    void commitUpdate(
      (curr, live, ts) => ({
        ...curr,
        fullness: live.fullness,
        energy: live.energy,
        lastUpdated: ts,
        timeline: curr.timeline.filter((item) => item.id !== eventId),
      }),
      'ลบรายการประวัติแล้ว'
    );
  };

  const handleClearTimeline = () => {
    void commitUpdate(
      (curr, live, ts) => ({
        ...curr,
        fullness: live.fullness,
        energy: live.energy,
        lastUpdated: ts,
        timeline: [],
      }),
      'ล้างประวัติ 24 ชั่วโมงล่าสุดเรียบร้อยแล้ว'
    );
  };

  return (
    <div className="onlyme-ambient-bg min-h-dvh w-full px-4 py-5 text-[#eef1f8]">
      <div className="mx-auto w-full max-w-[430px]">
        <DemoBanner
          visible={!isFirebaseConfigured && showDemoBanner}
          onDismiss={() => setShowDemoBanner(false)}
        />

        <HeaderBar isAdmin={isAdmin} onOpenAuth={handleHeaderAuthClick} />

        <main className="space-y-4">
          <StatusHeroCard status={status} now={now} />

          <StatBarsCard status={status} computed={computed} now={now} />

          <BoostButton count={status.dailyBoosts} onBoost={handleBoost} />

          <AnimatePresence>
            {isAdmin && (
              <div id="admin-panel-section">
                <AdminPanel
                  status={status}
                  computed={computed}
                  isDemoMode={!isFirebaseConfigured}
                  onRoutineWakeUp={handleRoutineWakeUp}
                  onRoutineLunch={handleRoutineLunch}
                  onRoutineCoffee={handleRoutineCoffee}
                  onRoutineSleep={handleRoutineSleep}
                  onQuickDelta={handleQuickDelta}
                  onSetStatsExact={handleSetStatsExact}
                  onUpdateStatusText={handleUpdateStatusText}
                  onUpdateMood={handleUpdateMood}
                  onToggleFreeze={handleToggleFreeze}
                  onToggleCaffeine={handleToggleCaffeine}
                  onResetDemo={handleResetDemo}
                  onLogout={handleLogout}
                />
              </div>
            )}
          </AnimatePresence>

          <TimelineFeed
            events={recentTimeline}
            isAdmin={isAdmin}
            onDeleteEvent={handleDeleteTimelineEvent}
            onClearAll={handleClearTimeline}
          />
        </main>

        <Footer
          isFirebaseMode={isFirebaseConfigured}
          isCheckingUpdate={isChecking}
          updateMessage={checkMessage}
          onCheckUpdate={() => void checkForUpdate(true)}
        />
      </div>

      {/* Subtle Thai action toast */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
            transition={{ duration: 0.18 }}
            role="status"
            aria-live="polite"
            className="fixed bottom-5 left-1/2 z-40 -translate-x-1/2 rounded-2xl border border-white/12 bg-[#161b2c]/95 px-4 py-2.5 text-xs font-medium text-[#eef1f8] shadow-2xl backdrop-blur-md whitespace-nowrap"
          >
            {toast}
          </motion.div>
        )}
      </AnimatePresence>

      <OfflineIndicator />

      <AdminLoginModal
        open={showLoginModal}
        isFirebaseMode={isFirebaseConfigured}
        onClose={() => setShowLoginModal(false)}
        onLogin={handleLogin}
      />

      <UpdateDialog
        update={availableUpdate}
        isUpdating={isUpdating}
        onApply={() => void applyUpdate()}
        onDismiss={dismissUpdate}
      />
    </div>
  );
}
