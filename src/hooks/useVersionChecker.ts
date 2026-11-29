import { useCallback, useEffect, useState } from 'react';
import { APP_VERSION } from '../constants';
import type { VersionInfo } from '../types';
import { isNewerVersion } from '../utils/statusMath';

export function useVersionChecker() {
  const [availableUpdate, setAvailableUpdate] = useState<VersionInfo | null>(null);
  const [isChecking, setIsChecking] = useState(false);
  const [checkMessage, setCheckMessage] = useState<string | null>(null);
  const [isUpdating, setIsUpdating] = useState(false);

  const checkForUpdate = useCallback(async (manual = false) => {
    setIsChecking(true);
    if (manual) setCheckMessage(null);

    try {
      const response = await fetch(`./version.json?t=${Date.now()}`, {
        cache: 'no-store',
        headers: {
          'Cache-Control': 'no-cache, no-store, must-revalidate',
          Pragma: 'no-cache',
        },
      });

      if (!response.ok) {
        throw new Error('ไม่สามารถตรวจสอบเวอร์ชันได้');
      }

      const data = (await response.json()) as VersionInfo;
      if (data?.version && isNewerVersion(data.version, APP_VERSION)) {
        setAvailableUpdate(data);
        setCheckMessage(null);
      } else if (manual) {
        setCheckMessage(`คุณใช้งานเวอร์ชันล่าสุดแล้ว (v${APP_VERSION})`);
      }
    } catch {
      if (manual) {
        setCheckMessage('ไม่สามารถเชื่อมต่อเพื่อตรวจสอบอัปเดตได้ในขณะนี้');
      }
    } finally {
      setIsChecking(false);
    }
  }, []);

  useEffect(() => {
    checkForUpdate(false);
  }, [checkForUpdate]);

  useEffect(() => {
    if (!checkMessage) return;
    const timer = window.setTimeout(() => setCheckMessage(null), 4000);
    return () => window.clearTimeout(timer);
  }, [checkMessage]);

  const applyUpdate = useCallback(async () => {
    setIsUpdating(true);
    try {
      if ('caches' in window) {
        const keys = await caches.keys();
        await Promise.all(keys.map((key) => caches.delete(key)));
      }
      if ('serviceWorker' in navigator) {
        const registrations = await navigator.serviceWorker.getRegistrations();
        await Promise.all(registrations.map((reg) => reg.unregister()));
      }
    } catch {
      // Proceed to reload even if cache/SW cleanup partially fails
    } finally {
      window.location.reload();
    }
  }, []);

  const dismissUpdate = useCallback(() => {
    setAvailableUpdate(null);
  }, []);

  return {
    availableUpdate,
    isChecking,
    checkMessage,
    isUpdating,
    checkForUpdate,
    applyUpdate,
    dismissUpdate,
  };
}
