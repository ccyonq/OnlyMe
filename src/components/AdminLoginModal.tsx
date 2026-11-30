import React, { useCallback, useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Delete, KeyRound, ShieldCheck, X } from 'lucide-react';
import { DEMO_PIN } from '../constants';

interface AdminLoginModalProps {
  open: boolean;
  isFirebaseMode: boolean;
  onClose: () => void;
  onLogin: (credentials?: { pin?: string }) => Promise<void>;
}

const KEYPAD_KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', 'del'] as const;

export const AdminLoginModal: React.FC<AdminLoginModalProps> = ({
  open,
  isFirebaseMode,
  onClose,
  onLogin,
}) => {
  const [pin, setPin] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (open) {
      setPin('');
      setError(null);
      setSubmitting(false);
    }
  }, [open]);

  const submitPin = useCallback(
    async (candidatePin: string) => {
      setSubmitting(true);
      setError(null);
      try {
        await onLogin({ pin: candidatePin });
        onClose();
      } catch (err) {
        setError(err instanceof Error ? err.message : 'รหัส PIN ไม่ถูกต้อง');
        setPin('');
      } finally {
        setSubmitting(false);
      }
    },
    [onClose, onLogin]
  );

  const handleKeyPress = useCallback(
    (key: string) => {
      if (submitting) return;
      setError(null);
      if (key === 'del') {
        setPin((prev) => prev.slice(0, -1));
        return;
      }
      if (!key) return;
      setPin((prev) => {
        if (prev.length >= 4) return prev;
        const next = prev + key;
        if (next.length === 4) {
          void submitPin(next);
        }
        return next;
      });
    },
    [submitPin, submitting]
  );

  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
        return;
      }
      if (isFirebaseMode) return;
      if (/^\d$/.test(e.key)) {
        handleKeyPress(e.key);
      } else if (e.key === 'Backspace') {
        handleKeyPress('del');
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyPress, isFirebaseMode, onClose, open]);

  const handleGoogleLogin = async () => {
    setSubmitting(true);
    setError(null);
    try {
      await onLogin();
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'เข้าสู่ระบบด้วย Google ไม่สำเร็จ');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16 }}
          role="dialog"
          aria-modal="true"
          aria-labelledby="admin-login-title"
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/75 p-4"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, y: 16, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.98 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            className="w-full max-w-[400px] overflow-hidden rounded-lg border border-[#3E4042] bg-[#242526] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Dialog Header */}
            <div className="flex items-center justify-between gap-3 border-b border-[#3E4042] px-5 py-4">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#3A3B3C] text-[#4599FF]">
                  {isFirebaseMode ? (
                    <ShieldCheck className="h-4.5 w-4.5" aria-hidden="true" />
                  ) : (
                    <KeyRound className="h-4.5 w-4.5" aria-hidden="true" />
                  )}
                </div>
                <div>
                  <h2 id="admin-login-title" className="font-display text-base font-bold text-[#E4E6EB]">
                    เข้าสู่ระบบผู้ดูแล
                  </h2>
                  <p className="text-xs text-[#B0B3B8]">
                    {isFirebaseMode
                      ? 'ยืนยันตัวตนด้วยบัญชี Google ของเจ้าของโปรไฟล์'
                      : `โหมดทดลองใช้ · รหัส PIN เริ่มต้นคือ ${DEMO_PIN}`}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="ปิดหน้าต่างเข้าสู่ระบบ"
                className="flex h-9 w-9 items-center justify-center rounded-full bg-[#3A3B3C] text-[#B0B3B8] transition-colors hover:bg-[#4E4F50] hover:text-[#E4E6EB]"
              >
                <X className="h-4.5 w-4.5" />
              </button>
            </div>

            <div className="p-5">
              {isFirebaseMode ? (
                <div className="space-y-4">
                  <p className="text-sm leading-relaxed text-[#B0B3B8]">
                    ระบบเชื่อมต่อกับ Firebase แล้ว กดปุ่มด้านล่างเพื่อเข้าสู่ระบบด้วยบัญชี Google ที่มีสิทธิ์ผู้ดูแล
                  </p>

                  {error && (
                    <p
                      role="alert"
                      className="rounded-md border border-[#F3425F]/40 bg-[#F3425F]/10 px-3.5 py-2.5 text-xs text-[#FFB3C0]"
                    >
                      {error}
                    </p>
                  )}

                  <button
                    type="button"
                    onClick={handleGoogleLogin}
                    disabled={submitting}
                    className="flex min-h-[44px] w-full items-center justify-center gap-3 rounded-md bg-[#E4E6EB] text-sm font-semibold text-[#18191A] transition-colors hover:bg-white disabled:opacity-60"
                  >
                    <svg className="h-4.5 w-4.5 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                      <path
                        fill="#4285F4"
                        d="M23.745 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-8.97z"
                      />
                      <path
                        fill="#34A853"
                        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24z"
                      />
                      <path
                        fill="#FBBC05"
                        d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14z"
                      />
                      <path
                        fill="#EA4335"
                        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96z"
                      />
                    </svg>
                    <span>{submitting ? 'กำลังเข้าสู่ระบบ...' : 'เข้าสู่ระบบด้วย Google'}</span>
                  </button>
                </div>
              ) : (
                <div>
                  <div className="mb-5 flex justify-center gap-4" aria-label="ช่องรหัส PIN 4 หลัก">
                    {[0, 1, 2, 3].map((idx) => {
                      const filled = idx < pin.length;
                      return (
                        <div
                          key={idx}
                          className={`h-3.5 w-3.5 rounded-full border transition-all duration-150 ${
                            filled
                              ? 'scale-110 border-[#4599FF] bg-[#4599FF]'
                              : 'border-[#4E4F50] bg-[#3A3B3C]'
                          }`}
                        />
                      );
                    })}
                  </div>

                  {error && (
                    <p
                      role="alert"
                      className="mb-4 rounded-md border border-[#F3425F]/40 bg-[#F3425F]/10 px-3.5 py-2 text-center text-xs text-[#FFB3C0]"
                    >
                      {error}
                    </p>
                  )}

                  <div className="grid grid-cols-3 gap-2">
                    {KEYPAD_KEYS.map((key, index) => {
                      if (key === '') {
                        return <div key={`empty-${index}`} aria-hidden="true" />;
                      }
                      if (key === 'del') {
                        return (
                          <button
                            key="del"
                            type="button"
                            onClick={() => handleKeyPress('del')}
                            aria-label="ลบตัวเลข"
                            className="flex min-h-[48px] items-center justify-center rounded-md bg-[#3A3B3C] text-[#B0B3B8] transition-colors hover:bg-[#4E4F50] hover:text-[#E4E6EB]"
                          >
                            <Delete className="h-5 w-5" />
                          </button>
                        );
                      }
                      return (
                        <button
                          key={key}
                          type="button"
                          onClick={() => handleKeyPress(key)}
                          className="flex min-h-[48px] items-center justify-center rounded-md bg-[#3A3B3C] font-display text-lg font-semibold tabular-nums text-[#E4E6EB] transition-colors hover:bg-[#4E4F50] active:scale-[0.97]"
                        >
                          {key}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
