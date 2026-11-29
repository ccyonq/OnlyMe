import type { Auth } from 'firebase/auth';
import type { Firestore } from 'firebase/firestore';
import type { StatusDoc } from './types';

export const isFirebaseConfigured: boolean;
export const auth: Auth | null;
export const db: Firestore | null;

export const OperationType: {
  CREATE: string;
  UPDATE: string;
  DELETE: string;
  LIST: string;
  GET: string;
  WRITE: string;
};

export function handleFirestoreError(
  error: unknown,
  operationType: string,
  path: string | null
): never;

export function createInitialDemoStatus(now?: number): StatusDoc;

export function subscribeStatus(
  onChange: (status: StatusDoc) => void,
  onError?: (error: Error) => void
): () => void;

export function saveStatus(nextStatus: StatusDoc): Promise<StatusDoc>;

export function incrementDailyBoost(currentStatus: StatusDoc): Promise<number>;

export function subscribeAuth(onAuthChange: (isAdmin: boolean) => void): () => void;

export function loginAdmin(credentials?: {
  pin?: string;
}): Promise<boolean>;

export function logoutAdmin(): Promise<void>;

export function resetDemoData(): StatusDoc | null;
