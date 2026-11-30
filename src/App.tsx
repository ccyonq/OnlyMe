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
import type { FeedFilter, StatusDoc, TimelineCategory, TimelineEvent } from './types';
import { filterLast24Hours, filterTimelineByTab } from './utils/statusMath';
import { useVersionChecker } from './hooks/useVersionChecker';
import { TopNavBar, type NavSection } from './components/TopNavBar';
import { DemoBanner } from './components/DemoBanner';
import { ProfileHeader } from './components/ProfileHeader';
import { IntroSidebar } from './components/IntroSidebar';
import { StatusComposer } from './components/StatusComposer';
import { PinnedStatusPost } from './components/PinnedStatusPost';
import { TimelineFeed } from './components/TimelineFeed';
import { AdminLoginModal } from './components/AdminLoginModal';
import { UpdateDialog } from './components/UpdateDialog';
import { OfflineIndicator } from './components/OfflineIndicator';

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
  const [activeFilter, setActiveFilter] = useState<FeedFilter>('all');
  const [activeNav, setActiveNav] = useState<NavSection>('feed');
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

  useEffect(() => subscribeStatus(setStatus), []);
  useEffect(() => subscribeAuth(setIsAdmin), []);

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 15_000);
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
    () => filterLast24Hours(status.timeline, now),
    [status.timeline, now]
  );

  const visibleTimeline = useMemo(
    () => filterTimelineByTab(recentTimeline, activeFilter),
    [recentTimeline, activeFilter]
  );

  const commitUpdate = useCallback(
    async (
      updater: (current: StatusDoc, timestamp: number) => StatusDoc,
      feedback?: string
    ) => {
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

  const handleBoost = useCallback(async () => {
    try {
      await incrementDailyBoost(status);
      showToast('ส่งกำลังใจเรียบร้อยแล้ว ขอบคุณนะ ❤️');
    } catch {
      showToast('ไม่สามารถส่งกำลังใจได้ในขณะนี้');
    }
  }, [status, showToast]);

  const handleShareLink = useCallback(async () => {
    const shareUrl = window.location.href;
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(shareUrl);
        showToast('คัดลอกลิงก์โปรไฟล์แล้ว');
        return;
      }
    } catch {
      // Fallback below
    }
    showToast('พร้อมแชร์ลิงก์จากแถบที่อยู่เบราว์เซอร์');
  }, [showToast]);

  const handleNavigate = (section: NavSection) => {
    setActiveNav(section);
    const targetId =
      section === 'feed'
        ? 'top'
        : section === 'timeline'
          ? 'timeline-section'
          : 'intro-section';
    const el = document.getElementById(targetId);
    el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleJumpToComposer = () => {
    const el = document.getElementById('status-composer');
    el?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  const handleHeaderAuthClick = () => {
    if (isAdmin) {
      handleJumpToComposer();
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

  // --- Status & Mood Updates ---

  const handleUpdateStatusText = (nextStatus: string) => {
    void commitUpdate(
      (curr, ts) => ({
        ...curr,
        currentlyDoing: nextStatus,
        statusUpdatedAt: ts,
        timeline: appendEvent(curr.timeline, nextStatus, 'status', ts),
      }),
      'โพสต์สถานะเรียบร้อยแล้ว'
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
      'ลบรายการออกจากไทม์ไลน์แล้ว'
    );
  };

  return (
    <div className="min-h-dvh w-full bg-[#18191A] text-[#E4E6EB]">
      <TopNavBar
        activeSection={activeNav}
        isAdmin={isAdmin}
        onNavigate={handleNavigate}
        onAuthAction={handleHeaderAuthClick}
      />

      <DemoBanner
        visible={!isFirebaseConfigured && showDemoBanner}
        onDismiss={() => setShowDemoBanner(false)}
      />

      <ProfileHeader
        status={status}
        now={now}
        isAdmin={isAdmin}
        activeFilter={activeFilter}
        onFilterChange={setActiveFilter}
        onBoost={handleBoost}
        onJumpToComposer={handleJumpToComposer}
        onLogout={handleLogout}
      />

      {/* Classic Facebook 2-Column Profile Layout (Left Intro Rail + Right Feed Column) */}
      <main className="mx-auto grid max-w-[980px] grid-cols-1 gap-4 px-4 py-4 sm:px-6 lg:grid-cols-[360px_minmax(0,1fr)]">
        <IntroSidebar
          status={status}
          now={now}
          recentEventCount={recentTimeline.length}
          isFirebaseMode={isFirebaseConfigured}
          isCheckingUpdate={isChecking}
          updateMessage={checkMessage}
          onCheckUpdate={() => void checkForUpdate(true)}
        />

        <div className="min-w-0 space-y-4">
          <AnimatePresence>
            {isAdmin && (
              <StatusComposer
                status={status}
                isDemoMode={!isFirebaseConfigured}
                onRoutineWakeUp={handleRoutineWakeUp}
                onRoutineLunch={handleRoutineLunch}
                onRoutineCoffee={handleRoutineCoffee}
                onRoutineSleep={handleRoutineSleep}
                onUpdateStatusText={handleUpdateStatusText}
                onUpdateMood={handleUpdateMood}
                onResetDemo={handleResetDemo}
              />
            )}
          </AnimatePresence>

          <PinnedStatusPost
            status={status}
            now={now}
            onBoost={handleBoost}
            onShareLink={() => void handleShareLink()}
          />

          <TimelineFeed
            events={visibleTimeline}
            now={now}
            activeFilter={activeFilter}
            isAdmin={isAdmin}
            onResetFilter={() => setActiveFilter('all')}
            onDeleteEvent={handleDeleteTimelineEvent}
          />
        </div>
      </main>

      {/* Bottom-left Facebook-style Toast */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            transition={{ duration: 0.16 }}
            role="status"
            aria-live="polite"
            className="fixed bottom-5 left-1/2 z-40 -translate-x-1/2 rounded-md border border-[#3E4042] bg-[#242526] px-4 py-2.5 text-xs font-medium text-[#E4E6EB] shadow-2xl whitespace-nowrap sm:left-5 sm:translate-x-0"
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
