/**
 * OnlyMe — Firebase Auth & Firestore Setup + Local Demo Mode Fallback
 *
 * เชื่อมต่อกับ Firebase โปรเจกต์ที่ตั้งค่าไว้ใน firebase-applet-config.json
 * ใช้ Google Login สำหรับยืนยันตัวตนผู้ดูแล และ Cloud Firestore สำหรับซิงก์สถานะเรียลไทม์
 */

import { getApps, initializeApp, type FirebaseApp } from 'firebase/app';
import {
  GoogleAuthProvider,
  getAuth,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type Auth,
  type User,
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
  type Firestore,
} from 'firebase/firestore';
import firebaseConfig from '../firebase-applet-config.json';
import { DEMO_PIN, TIMELINE_WINDOW_MS } from './constants';
import type { StatusDoc, TimelineCategory, TimelineEvent } from './types';
import { getTodayDateKey } from './utils/statusMath';

const BOOTSTRAPPED_ADMIN_EMAIL = 'cc.yonq@gmail.com';

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

interface FirebaseConfigShape {
  apiKey?: string;
  projectId?: string;
  firestoreDatabaseId?: string;
}

function hasValidFirebaseConfig(cfg: FirebaseConfigShape | undefined): boolean {
  return (
    Boolean(cfg?.apiKey) &&
    Boolean(cfg?.projectId) &&
    !String(cfg?.apiKey).startsWith('YOUR_') &&
    !String(cfg?.projectId).startsWith('YOUR_') &&
    String(cfg?.projectId) !== 'remixed-project-id'
  );
}

export const isFirebaseConfigured = hasValidFirebaseConfig(firebaseConfig);

let app: FirebaseApp | null = null;
export let auth: Auth | null = null;
export let db: Firestore | null = null;

if (isFirebaseConfigured) {
  app = getApps().length ? getApps()[0] : initializeApp(firebaseConfig);
  db = firebaseConfig.firestoreDatabaseId
    ? getFirestore(app, firebaseConfig.firestoreDatabaseId)
    : getFirestore(app);
  auth = getAuth(app);
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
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
        })) ?? [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

async function testConnection(): Promise<void> {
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

const LOCAL_STORAGE_KEY = 'onlyme_demo_status_v2';
const LOCAL_AUTH_KEY = 'onlyme_demo_admin_v1';
const LOCAL_EVENT_NAME = 'onlyme-local-sync';
const LOCAL_AUTH_EVENT = 'onlyme-local-auth';

const ALLOWED_CATEGORIES = new Set<TimelineCategory>([
  'routine',
  'food',
  'energy',
  'status',
  'sleep',
  'caffeine',
]);

export function createInitialDemoStatus(now: number = Date.now()): StatusDoc {
  const hour = 60 * 60 * 1000;
  const min = 60 * 1000;
  return {
    currentlyDoing: 'กำลังพัฒนาแอป 💻',
    mood: '😊 อารมณ์ดี',
    statusUpdatedAt: now - 14 * min,
    dailyBoosts: 0,
    boostDate: getTodayDateKey(now),
    timeline: [
      {
        id: 'seed-1',
        timestamp: now - 14 * min,
        text: 'กำลังพัฒนาแอป 💻',
        category: 'status',
      },
      {
        id: 'seed-2',
        timestamp: now - Math.round(2.4 * hour),
        text: 'กินข้าวเที่ยง 🍜',
        category: 'food',
      },
      {
        id: 'seed-3',
        timestamp: now - Math.round(5.2 * hour),
        text: 'ตื่นนอน ☀️',
        category: 'routine',
      },
    ],
  };
}

function sanitizeTimeline(list: unknown, now: number = Date.now()): TimelineEvent[] {
  const cutoff = now - TIMELINE_WINDOW_MS;
  if (!Array.isArray(list)) return [];
  return list
    .filter(
      (item): item is Record<string, unknown> =>
        Boolean(item) &&
        typeof item === 'object' &&
        typeof (item as Record<string, unknown>).timestamp === 'number' &&
        ((item as Record<string, unknown>).timestamp as number) >= cutoff
    )
    .sort((a, b) => (b.timestamp as number) - (a.timestamp as number))
    .slice(0, 40)
    .map((item, idx) => {
      const ts = Math.max(0, Math.trunc(item.timestamp as number));
      const rawCat = item.category as TimelineCategory;
      return {
        id: String(item.id || `${ts}-${idx}`).slice(0, 64),
        timestamp: ts,
        text: String(item.text || '').trim().slice(0, 200) || 'อัปเดตสถานะ',
        category: ALLOWED_CATEGORIES.has(rawCat) ? rawCat : 'status',
      };
    });
}

function normalizeStatus(raw: unknown, now: number = Date.now()): StatusDoc {
  const base = createInitialDemoStatus(now);
  const source = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
  const today = getTodayDateKey(now);

  const rawUpdatedAt = source.statusUpdatedAt ?? source.lastUpdated ?? base.statusUpdatedAt;

  return {
    currentlyDoing:
      String(source.currentlyDoing || base.currentlyDoing).trim().slice(0, 120) ||
      base.currentlyDoing,
    mood: String(source.mood || base.mood).trim().slice(0, 80) || base.mood,
    statusUpdatedAt: Math.max(0, Math.trunc(Number(rawUpdatedAt) || now)),
    dailyBoosts:
      source.boostDate === today ? Math.max(0, Math.trunc(Number(source.dailyBoosts) || 0)) : 0,
    boostDate: today,
    timeline: sanitizeTimeline(source.timeline ?? base.timeline, now),
  };
}

function buildFirestoreStatusPayload(nextStatus: StatusDoc) {
  const now = Date.now();
  const normalized = normalizeStatus(nextStatus, now);
  return {
    currentlyDoing: normalized.currentlyDoing,
    mood: normalized.mood,
    statusUpdatedAt: normalized.statusUpdatedAt,
    timeline: normalized.timeline,
    updatedAt: serverTimestamp(),
    updatedBy: auth?.currentUser?.uid || '',
  };
}

function readLocalStatus(): StatusDoc {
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

function writeLocalStatus(nextStatus: StatusDoc): StatusDoc {
  const normalized = normalizeStatus(nextStatus);
  try {
    window.localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(normalized));
  } catch {
    // Ignore storage restriction
  }
  window.dispatchEvent(new CustomEvent<StatusDoc>(LOCAL_EVENT_NAME, { detail: normalized }));
  return normalized;
}

export function subscribeStatus(
  onChange: (status: StatusDoc) => void,
  onError?: (error: Error) => void
): () => void {
  if (isFirebaseConfigured && db) {
    let latestStatusData: Record<string, unknown> | null = null;
    let latestBoostCount = 0;
    let latestBoostDate = getTodayDateKey();

    const emitMerged = () => {
      const now = Date.now();
      const today = getTodayDateKey(now);
      const base = latestStatusData
        ? normalizeStatus(latestStatusData, now)
        : createInitialDemoStatus(now);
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
        latestStatusData = snap.exists() ? (snap.data() as Record<string, unknown>) : null;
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

  const handleCustom = (event: Event) => {
    const customEvent = event as CustomEvent<StatusDoc>;
    onChange(normalizeStatus(customEvent.detail));
  };
  const handleStorage = (event: StorageEvent) => {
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

export async function saveStatus(nextStatus: StatusDoc): Promise<StatusDoc> {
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

export async function incrementDailyBoost(currentStatus: StatusDoc): Promise<number> {
  const today = getTodayDateKey();

  if (isFirebaseConfigured && db) {
    const boostPath = `${BOOSTS_COLLECTION}/${today}`;
    const boostRef = doc(db, BOOSTS_COLLECTION, today);
    try {
      return await runTransaction(db, async (tx) => {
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
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, boostPath);
    }
  }

  const latest = readLocalStatus();
  const isSameDay = latest.boostDate === today || currentStatus?.boostDate === today;
  const updated: StatusDoc = {
    ...latest,
    dailyBoosts: isSameDay ? (latest.dailyBoosts || 0) + 1 : 1,
    boostDate: today,
  };
  writeLocalStatus(updated);
  return updated.dailyBoosts;
}

async function checkIsAdminUser(user: User | null): Promise<boolean> {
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

export function subscribeAuth(onAuthChange: (isAdmin: boolean) => void): () => void {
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

export async function loginAdmin(credentials: { pin?: string } = {}): Promise<boolean> {
  if (isFirebaseConfigured && auth) {
    const provider = new GoogleAuthProvider();
    provider.setCustomParameters({ prompt: 'select_account' });
    let result;
    try {
      result = await signInWithPopup(auth, provider);
    } catch (error) {
      const code =
        error && typeof error === 'object' && 'code' in error
          ? String((error as { code?: unknown }).code || '')
          : '';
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
      throw new Error(`ไม่สามารถเข้าสู่ระบบด้วย Google ได้ (${code || 'unknown'})`);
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

export async function logoutAdmin(): Promise<void> {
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

export function resetDemoData(): StatusDoc | null {
  if (isFirebaseConfigured) return null;
  const fresh = createInitialDemoStatus();
  return writeLocalStatus(fresh);
}
