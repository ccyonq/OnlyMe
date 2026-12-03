import { useCallback, useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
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
import { filterLast24Hours } from './utils/statusMath';
import { useVersionChecker } from './hooks/useVersionChecker';
import { DemoBanner } from './components/DemoBanner';
import { HeaderBar } from './components/HeaderBar';
import { StatusHeroCard } from './components/StatusHeroCard';
import { BoostButton } from './components/BoostButton';
import { AdminPanel } from './components/AdminPanel';
import { TimelineFeed } from './components/TimelineFeed';
import { AdminLoginModal } from './components/AdminLoginModal';
import { UpdateDialog } from './components/UpdateDialog';
import { OfflineIndicator } from './components/OfflineIndicator';
import { Footer } from './components/Footer';
import { MaintenanceScreen } from './components/MaintenanceScreen';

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
  const [status, setStatus] = useState<StatusDoc | null>(() =>
    isFirebaseConfigured ? null : createInitialDemoStatus()
  );
  const [isAdmin, setIsAdmin] = useState(false);
  const [isAuthReady, setIsAuthReady] = useState(!isFirebaseConfigured);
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
      setIsAuthReady(true);
    });
    return unsub;
  }, []);

  // Refresh relative timestamps every 15 seconds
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

  const recentTimeline = useMemo(
    () => (status ? filterLast24Hours(status.timeline, now) : []),
    [status, now]
  );

  const commitUpdate = useCallback(
    async (
      updater: (current: StatusDoc, timestamp: number) => StatusDoc,
      feedback?: string
    ) => {
      if (!status) return;
      const timestamp = Date.now();
      const next = updater(status, timestamp);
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
    if (!status) return;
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
      (curr, ts) => ({
        ...curr,
        currentlyDoing: 'กำลังเริ่มต้นวันใหม่ ☀️',
        mood: '😊 อารมณ์ดี',
        statusUpdatedAt: ts,
        timeline: appendEvent(curr.timeline, 'ตื่นนอน ☀️', 'routine', ts),
      }),
      'อรุณสวัสดิ์! อัปเดตสถานะตื่นนอนแล้ว ☀️'
    );
  };

  const handleRoutineLunch = () => {
    void commitUpdate(
      (curr, ts) => ({
        ...curr,
        currentlyDoing: 'กำลังกินข้าวเที่ยง 🍜',
        statusUpdatedAt: ts,
        timeline: appendEvent(curr.timeline, 'กินข้าวเที่ยง 🍜', 'food', ts),
      }),
      'บันทึกมื้อเที่ยงเรียบร้อย 🍜'
    );
  };

  const handleRoutineCoffee = () => {
    void commitUpdate(
      (curr, ts) => ({
        ...curr,
        currentlyDoing: 'กำลังกินกาแฟ ☕',
        mood: '☕ ตื่นตัว',
        statusUpdatedAt: ts,
        timeline: appendEvent(curr.timeline, 'กินกาแฟ ☕', 'caffeine', ts),
      }),
      'บันทึกเวลากินกาแฟเรียบร้อย ☕'
    );
  };

  const handleRoutineSleep = () => {
    void commitUpdate(
      (curr, ts) => ({
        ...curr,
        currentlyDoing: 'กำลังนอนหลับ 💤',
        mood: '😴 ง่วงนอน',
        statusUpdatedAt: ts,
        timeline: appendEvent(curr.timeline, 'เข้านอน 💤', 'sleep', ts),
      }),
      'อัปเดตสถานะเข้านอนแล้ว ฝันดีนะ 💤'
    );
  };

  // --- Status & Mood Controls ---

  const handleUpdateStatusText = (nextStatus: string) => {
    void commitUpdate(
      (curr, ts) => ({
        ...curr,
        currentlyDoing: nextStatus,
        statusUpdatedAt: ts,
        timeline: appendEvent(curr.timeline, nextStatus, 'status', ts),
      }),
      'อัปเดตสถานะเรียบร้อยแล้ว'
    );
  };

  const handleUpdateMood = (nextMood: string) => {
    void commitUpdate(
      (curr, ts) => ({
        ...curr,
        mood: nextMood,
        timeline: appendEvent(curr.timeline, nextMood, 'status', ts),
      }),
      'อัปเดตอารมณ์เรียบร้อยแล้ว'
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
      (curr) => ({
        ...curr,
        timeline: curr.timeline.filter((item) => item.id !== eventId),
      }),
      'ลบรายการประวัติแล้ว'
    );
  };

  const handleToggleMaintenance = (enabled: boolean) => {
    void commitUpdate(
      (curr) => ({
        ...curr,
        isMaintenance: enabled,
      }),
      enabled
        ? 'เปิดโหมดกำลังปรับปรุงแล้ว'
        : 'ปิดโหมดกำลังปรับปรุงแล้ว หน้าเว็บกลับมาแสดงปกติ'
    );
  };

  const isInitialLoading = !status || !isAuthReady;
  const isMaintenanceMode = Boolean(status?.isMaintenance);

  return (
    <div className="onlyme-ambient-bg min-h-dvh w-full px-4 py-5 text-[#eef1f8]">
      <div className="mx-auto w-full max-w-[430px]">
        {isInitialLoading ? (
          <div
            role="status"
            aria-live="polite"
            className="flex min-h-[calc(100dvh-2.5rem)] flex-col items-center justify-center gap-3 text-center"
          >
            <div
              aria-hidden="true"
              className="h-7 w-7 animate-spin rounded-full border-2 border-white/15 border-t-[#d5c6ff]"
            />
            <span className="text-xs font-medium text-[#8f9ab4]">กำลังโหลด...</span>
          </div>
        ) : isMaintenanceMode && !isAdmin ? (
          <MaintenanceScreen isAdmin={false} onOpenAuth={handleHeaderAuthClick} />
        ) : (
          <>
            <DemoBanner
              visible={!isFirebaseConfigured && showDemoBanner}
              onDismiss={() => setShowDemoBanner(false)}
            />

            <HeaderBar isAdmin={isAdmin} onOpenAuth={handleHeaderAuthClick} />

            <main className="space-y-4">
              {isMaintenanceMode ? (
                <MaintenanceScreen isAdmin />
              ) : (
                <StatusHeroCard status={status} now={now} />
              )}

              <AnimatePresence>
                {isAdmin && (
                  <div id="admin-panel-section">
                    <AdminPanel
                      status={status}
                      isDemoMode={!isFirebaseConfigured}
                      onRoutineWakeUp={handleRoutineWakeUp}
                      onRoutineLunch={handleRoutineLunch}
                      onRoutineCoffee={handleRoutineCoffee}
                      onRoutineSleep={handleRoutineSleep}
                      onUpdateStatusText={handleUpdateStatusText}
                      onUpdateMood={handleUpdateMood}
                      onToggleMaintenance={handleToggleMaintenance}
                      onResetDemo={handleResetDemo}
                      onLogout={handleLogout}
                    />
                  </div>
                )}
              </AnimatePresence>

              {!isMaintenanceMode && (
                <>
                  <TimelineFeed
                    events={recentTimeline}
                    isAdmin={isAdmin}
                    onDeleteEvent={handleDeleteTimelineEvent}
                  />

                  <BoostButton count={status.dailyBoosts} onBoost={handleBoost} />
                </>
              )}
            </main>

            {!isMaintenanceMode && (
              <Footer
                isFirebaseMode={isFirebaseConfigured}
                isCheckingUpdate={isChecking}
                updateMessage={checkMessage}
                onCheckUpdate={() => void checkForUpdate(true)}
              />
            )}
          </>
        )}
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
