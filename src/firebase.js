/**
 * OnlyMe — Firebase Auth & Firestore Setup + Local Demo Mode Fallback
 *
 * เชื่อมต่อกับ Firebase โปรเจกต์ที่ตั้งค่าไว้ใน firebase-applet-config.json
 * ใช้ Google Login สำหรับยืนยันตัวตนผู้ดูแล และ Cloud Firestore สำหรับซิงก์สถานะเรียลไทม์
 */

import { initializeApp, getApps } from 'firebase/app';
import {
  GoogleAuthProvider,
  getAuth,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
} from 'firebase/auth';
import {
  doc,
  getDoc,
  getDocFromServer,
  getFirestore,
  onSnapshot,
  runTransaction,
  serverTimestamp,
  setDoc,
} from 'firebase/firestore';
import firebaseConfig from '../firebase-applet-config.json';
import { DEMO_PIN, TIMELINE_WINDOW_MS } from './constants';
import { clampPercent, getTodayDateKey } from './utils/statusMath';

const BOOTSTRAPPED_ADMIN_EMAIL = 'cc.yonq@gmail.com';

export const OperationType = {
  CREATE: 'create',
  UPDATE: 'update',
  DELETE: 'delete',
  LIST: 'list',
  GET: 'get',
  WRITE: 'write',
};

function hasValidFirebaseConfig(cfg) {
  return (
    Boolean(cfg?.apiKey) &&
    Boolean(cfg?.projectId) &&
    !String(cfg.apiKey).startsWith('YOUR_') &&
    !String(cfg.projectId).startsWith('YOUR_') &&
    String(cfg.projectId) !== 'remixed-project-id'
  );
}

export const isFirebaseConfigured = hasValidFirebaseConfig(firebaseConfig);

let app = null;
export let auth = null;
export let db = null;

if (isFirebaseConfigured) {
  app = getApps().length ? getApps()[0] : initializeApp(firebaseConfig);
  db = firebaseConfig.firestoreDatabaseId
    ? getFirestore(app, firebaseConfig.firestoreDatabaseId)
    : getFirestore(app);
  auth = getAuth(app);
}

export function handleFirestoreError(error, operationType, path) {
  const errInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth?.currentUser?.uid ?? null,
      email: auth?.currentUser?.email ?? null,
      emailVerified: auth?.currentUser?.emailVerified ?? null,
      isAnonymous: auth?.currentUser?.isAnonymous ?? null,
      tenantId: auth?.currentUser?.tenantId ?? null,
      providerInfo:
        auth?.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

async function testConnection() {
  if (!isFirebaseConfigured || !db) return;
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
  }
}

if (isFirebaseConfigured && typeof window !== 'undefined') {
  void testConnection();
}

const STATUS_COLLECTION = 'status';
const STATUS_DOC_ID = 'current';
const BOOSTS_COLLECTION = 'boosts';
const ADMINS_COLLECTION = 'admins';

const LOCAL_STORAGE_KEY = 'onlyme_demo_status_v1';
const LOCAL_AUTH_KEY = 'onlyme_demo_admin_v1';
const LOCAL_EVENT_NAME = 'onlyme-local-sync';
const LOCAL_AUTH_EVENT = 'onlyme-local-auth';

const ALLOWED_CATEGORIES = new Set([
  'routine',
  'food',
  'energy',
  'status',
  'sleep',
  'caffeine',
]);

export function createInitialDemoStatus(now = Date.now()) {
  const hour = 60 * 60 * 1000;
  const min = 60 * 1000;
  return {
    currentlyDoing: 'กำลังพัฒนาแอป 💻',
    mood: '😊 อารมณ์ดี',
    fullness: 78,
    energy: 86,
    lastUpdated: now - 14 * min,
    statusUpdatedAt: now - 14 * min,
    isSleeping: false,
    sleepStartedAt: null,
    hasCaffeine: false,
    caffeineUntil: null,
    isFrozen: false,
    dailyBoosts: 0,
    boostDate: getTodayDateKey(now),
    timeline: [
      {
        id: 'seed-1',
        timestamp: now - 14 * min,
        text: 'อัปเดตสถานะเป็น "กำลังพัฒนาแอป 💻"',
        category: 'status',
      },
      {
        id: 'seed-2',
        timestamp: now - Math.round(2.4 * hour),
        text: 'กินข้าวเที่ยงแล้ว (+40% ความอิ่ม)',
        category: 'food',
      },
      {
        id: 'seed-3',
        timestamp: now - Math.round(5.2 * hour),
        text: 'ตื่นนอนแล้ว (+42% พลังงาน)',
        category: 'routine',
      },
    ],
  };
}

function sanitizeTimeline(list, now = Date.now()) {
  const cutoff = now - TIMELINE_WINDOW_MS;
  if (!Array.isArray(list)) return [];
  return list
    .filter((item) => item && typeof item.timestamp === 'number' && item.timestamp >= cutoff)
    .sort((a, b) => b.timestamp - a.timestamp)
    .slice(0, 40)
    .map((item, idx) => ({
      id: String(item.id || `${Math.trunc(item.timestamp)}-${idx}`).slice(0, 64),
      timestamp: Math.max(0, Math.trunc(item.timestamp)),
      text: String(item.text || '').trim().slice(0, 200) || 'อัปเดตสถานะ',
      category: ALLOWED_CATEGORIES.has(item.category) ? item.category : 'status',
    }));
}

function normalizeStatus(raw, now = Date.now()) {
  const base = createInitialDemoStatus(now);
  const merged = { ...base, ...(raw || {}) };
  const today = getTodayDateKey(now);

  if (merged.boostDate !== today) {
    merged.dailyBoosts = 0;
    merged.boostDate = today;
  }

  merged.currentlyDoing = String(merged.currentlyDoing || base.currentlyDoing).trim().slice(0, 120) || base.currentlyDoing;
  merged.mood = String(merged.mood || base.mood).trim().slice(0, 80) || base.mood;
  merged.fullness = clampPercent(Number(merged.fullness));
  merged.energy = clampPercent(Number(merged.energy));
  merged.lastUpdated = Math.max(0, Math.trunc(Number(merged.lastUpdated) || now));
  merged.statusUpdatedAt = Math.max(0, Math.trunc(Number(merged.statusUpdatedAt) || merged.lastUpdated));
  merged.isSleeping = Boolean(merged.isSleeping);
  merged.sleepStartedAt =
    merged.sleepStartedAt != null && Number.isFinite(Number(merged.sleepStartedAt))
      ? Math.max(0, Math.trunc(Number(merged.sleepStartedAt)))
      : null;
  merged.hasCaffeine = Boolean(merged.hasCaffeine);
  merged.caffeineUntil =
    merged.caffeineUntil != null && Number.isFinite(Number(merged.caffeineUntil))
      ? Math.max(0, Math.trunc(Number(merged.caffeineUntil)))
      : null;
  merged.isFrozen = Boolean(merged.isFrozen);
  merged.timeline = sanitizeTimeline(merged.timeline, now);

  return merged;
}

function buildFirestoreStatusPayload(nextStatus) {
  const now = Date.now();
  const normalized = normalizeStatus(nextStatus, now);
  return {
    currentlyDoing: normalized.currentlyDoing,
    mood: normalized.mood,
    fullness: normalized.fullness,
    energy: normalized.energy,
    lastUpdated: normalized.lastUpdated,
    statusUpdatedAt: normalized.statusUpdatedAt,
    isSleeping: normalized.isSleeping,
    sleepStartedAt: normalized.sleepStartedAt,
    hasCaffeine: normalized.hasCaffeine,
    caffeineUntil: normalized.caffeineUntil,
    isFrozen: normalized.isFrozen,
    timeline: normalized.timeline,
    updatedAt: serverTimestamp(),
    updatedBy: auth?.currentUser?.uid || '',
  };
}

function readLocalStatus() {
  try {
    const raw = window.localStorage.getItem(LOCAL_STORAGE_KEY);
    if (!raw) {
      const seeded = createInitialDemoStatus();
      window.localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(seeded));
      return seeded;
    }
    return normalizeStatus(JSON.parse(raw));
  } catch {
    return createInitialDemoStatus();
  }
}

function writeLocalStatus(nextStatus) {
  const normalized = normalizeStatus(nextStatus);
  try {
    window.localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(normalized));
  } catch {
    // Ignore storage restriction
  }
  window.dispatchEvent(new CustomEvent(LOCAL_EVENT_NAME, { detail: normalized }));
  return normalized;
}

export function subscribeStatus(onChange, onError) {
  if (isFirebaseConfigured && db) {
    let latestStatusData = null;
    let latestBoostCount = 0;
    let latestBoostDate = getTodayDateKey();

    const emitMerged = () => {
      const now = Date.now();
      const today = getTodayDateKey(now);
      const base = latestStatusData ? normalizeStatus(latestStatusData, now) : createInitialDemoStatus(now);
      onChange({
        ...base,
        dailyBoosts: latestBoostDate === today ? latestBoostCount : 0,
        boostDate: today,
      });
    };

    const statusPath = `${STATUS_COLLECTION}/${STATUS_DOC_ID}`;
    const unsubStatus = onSnapshot(
      doc(db, STATUS_COLLECTION, STATUS_DOC_ID),
      (snap) => {
        latestStatusData = snap.exists() ? snap.data() : null;
        emitMerged();
      },
      (error) => {
        if (onError) onError(error);
        handleFirestoreError(error, OperationType.GET, statusPath);
      }
    );

    const today = getTodayDateKey();
    const boostPath = `${BOOSTS_COLLECTION}/${today}`;
    const unsubBoost = onSnapshot(
      doc(db, BOOSTS_COLLECTION, today),
      (snap) => {
        if (snap.exists()) {
          const data = snap.data();
          latestBoostDate = typeof data.dateKey === 'string' ? data.dateKey : today;
          latestBoostCount = typeof data.count === 'number' ? data.count : 0;
        } else {
          latestBoostDate = today;
          latestBoostCount = 0;
        }
        emitMerged();
      },
      (error) => {
        if (onError) onError(error);
        handleFirestoreError(error, OperationType.GET, boostPath);
      }
    );

    return () => {
      unsubStatus();
      unsubBoost();
    };
  }

  // Local Demo Mode fallback
  onChange(readLocalStatus());

  const handleCustom = (event) => {
    onChange(normalizeStatus(event.detail));
  };
  const handleStorage = (event) => {
    if (event.key === LOCAL_STORAGE_KEY && event.newValue) {
      try {
        onChange(normalizeStatus(JSON.parse(event.newValue)));
      } catch {
        // Ignore malformed cross-tab payloads
      }
    }
  };

  window.addEventListener(LOCAL_EVENT_NAME, handleCustom);
  window.addEventListener('storage', handleStorage);

  return () => {
    window.removeEventListener(LOCAL_EVENT_NAME, handleCustom);
    window.removeEventListener('storage', handleStorage);
  };
}

export async function saveStatus(nextStatus) {
  const normalized = normalizeStatus(nextStatus);
  if (isFirebaseConfigured && db) {
    if (!auth?.currentUser) {
      throw new Error('กรุณาเข้าสู่ระบบผู้ดูแลก่อนบันทึกสถานะ');
    }
    const statusPath = `${STATUS_COLLECTION}/${STATUS_DOC_ID}`;
    const payload = buildFirestoreStatusPayload(normalized);
    try {
      await setDoc(doc(db, STATUS_COLLECTION, STATUS_DOC_ID), payload);
      return normalized;
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, statusPath);
    }
  }
  return writeLocalStatus(normalized);
}

export async function incrementDailyBoost(currentStatus) {
  const today = getTodayDateKey();

  if (isFirebaseConfigured && db) {
    const boostPath = `${BOOSTS_COLLECTION}/${today}`;
    const boostRef = doc(db, BOOSTS_COLLECTION, today);
    try {
      const nextCount = await runTransaction(db, async (tx) => {
        const snap = await tx.get(boostRef);
        if (!snap.exists()) {
          tx.set(boostRef, {
            dateKey: today,
            count: 1,
            updatedAt: serverTimestamp(),
          });
          return 1;
        }
        const currentCount = Number(snap.data()?.count || 0);
        const updatedCount = currentCount + 1;
        tx.update(boostRef, {
          count: updatedCount,
          updatedAt: serverTimestamp(),
        });
        return updatedCount;
      });
      return nextCount;
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, boostPath);
    }
  }

  const latest = readLocalStatus();
  const isSameDay = latest.boostDate === today || currentStatus?.boostDate === today;
  const updated = {
    ...latest,
    dailyBoosts: isSameDay ? (latest.dailyBoosts || 0) + 1 : 1,
    boostDate: today,
  };
  writeLocalStatus(updated);
  return updated.dailyBoosts;
}

async function checkIsAdminUser(user) {
  if (!user) return false;
  if (user.emailVerified && user.email === BOOTSTRAPPED_ADMIN_EMAIL) {
    return true;
  }
  if (!db) return false;
  try {
    const adminSnap = await getDoc(doc(db, ADMINS_COLLECTION, user.uid));
    return adminSnap.exists();
  } catch {
    return false;
  }
}

export function subscribeAuth(onAuthChange) {
  if (isFirebaseConfigured && auth) {
    return onAuthStateChanged(auth, async (user) => {
      if (!user) {
        onAuthChange(false);
        return;
      }
      const allowed = await checkIsAdminUser(user);
      onAuthChange(allowed);
    });
  }

  const readAuth = () => {
    try {
      return window.localStorage.getItem(LOCAL_AUTH_KEY) === 'true';
    } catch {
      return false;
    }
  };

  onAuthChange(readAuth());

  const handleLocalAuth = () => onAuthChange(readAuth());
  window.addEventListener(LOCAL_AUTH_EVENT, handleLocalAuth);
  return () => window.removeEventListener(LOCAL_AUTH_EVENT, handleLocalAuth);
}

export async function loginAdmin(credentials = {}) {
  if (isFirebaseConfigured && auth) {
    const provider = new GoogleAuthProvider();
    provider.setCustomParameters({ prompt: 'select_account' });
    let result;
    try {
      result = await signInWithPopup(auth, provider);
    } catch (error) {
      const code = error && typeof error === 'object' ? String(error.code || '') : '';
      if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
        throw new Error('ยกเลิกการเข้าสู่ระบบด้วย Google');
      }
      if (code === 'auth/popup-blocked') {
        throw new Error('เบราว์เซอร์บล็อกหน้าต่างป๊อปอัป กรุณาอนุญาตป๊อปอัปแล้วลองอีกครั้ง');
      }
      if (code === 'auth/unauthorized-domain') {
        const host = typeof window !== 'undefined' ? window.location.hostname : 'โดเมนนี้';
        throw new Error(
          `โดเมน ${host} ยังไม่ได้รับอนุญาตใน Firebase (auth/unauthorized-domain) กรุณาเพิ่มใน Authentication → Settings → Authorized domains`
        );
      }
      throw new Error(
        `ไม่สามารถเข้าสู่ระบบด้วย Google ได้ (${code || 'unknown'})`
      );
    }

    const allowed = await checkIsAdminUser(result.user);
    if (!allowed) {
      await signOut(auth);
      throw new Error(`บัญชี ${result.user.email || ''} ไม่มีสิทธิ์ผู้ดูแลสำหรับแอปนี้`);
    }
    return true;
  }

  if (String(credentials.pin || '').trim() !== DEMO_PIN) {
    throw new Error('รหัส PIN ไม่ถูกต้อง (โหมดทดลองใช้คือ 1234)');
  }

  try {
    window.localStorage.setItem(LOCAL_AUTH_KEY, 'true');
  } catch {
    // Ignore storage restriction
  }
  window.dispatchEvent(new Event(LOCAL_AUTH_EVENT));
  return true;
}

export async function logoutAdmin() {
  if (isFirebaseConfigured && auth) {
    await signOut(auth);
    return;
  }

  try {
    window.localStorage.removeItem(LOCAL_AUTH_KEY);
  } catch {
    // Ignore storage restriction
  }
  window.dispatchEvent(new Event(LOCAL_AUTH_EVENT));
}

export function resetDemoData() {
  if (isFirebaseConfigured) return null;
  const fresh = createInitialDemoStatus();
  return writeLocalStatus(fresh);
}
