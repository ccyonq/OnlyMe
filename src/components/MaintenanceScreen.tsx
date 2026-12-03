import React from 'react';
import { motion } from 'motion/react';
import { Lock, Wrench } from 'lucide-react';

interface MaintenanceScreenProps {
  isAdmin: boolean;
  onOpenAuth?: () => void;
}

export const MaintenanceScreen: React.FC<MaintenanceScreenProps> = ({
  isAdmin,
  onOpenAuth,
}) => {
  if (isAdmin) {
    return (
      <motion.section
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
        aria-label="สถานะโหมดกำลังปรับปรุง"
        className="glass-surface relative overflow-hidden rounded-3xl border-[#ffd6a5]/25 p-6 text-center"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-12 -top-12 h-36 w-36 rounded-full bg-[#ffd6a5]/[0.11] blur-2xl"
        />

        <div className="relative flex flex-col items-center">
          <div className="mb-3.5 flex h-12 w-12 items-center justify-center rounded-2xl border border-[#ffd6a5]/30 bg-[#ffd6a5]/[0.12] text-[#ffd6a5]">
            <Wrench className="h-5 w-5" aria-hidden="true" />
          </div>

          <h2 className="font-display text-xl font-semibold tracking-tight text-white text-balance">
            กำลังปรับปรุง
          </h2>
          <p className="mt-1.5 max-w-[300px] text-xs leading-relaxed text-[#b7c0d6]">
            โหมดกำลังปรับปรุงเปิดใช้งานอยู่ ผู้เข้าชมทั่วไปจะเห็นเฉพาะหน้านี้เท่านั้น
          </p>
        </div>
      </motion.section>
    );
  }

  return (
    <div className="flex min-h-[calc(100dvh-2.5rem)] flex-col items-center justify-center py-8">
      <motion.main
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
        aria-label="กำลังปรับปรุง"
        className="glass-surface relative w-full overflow-hidden rounded-3xl p-8 text-center"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-12 -top-12 h-40 w-40 rounded-full bg-[#ffd6a5]/[0.11] blur-2xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-14 -left-10 h-40 w-40 rounded-full bg-[#d5c6ff]/[0.09] blur-2xl"
        />

        <div className="relative flex flex-col items-center">
          <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-2xl border border-[#ffd6a5]/25 bg-[#ffd6a5]/[0.11] text-[#ffd6a5]">
            <Wrench className="h-7 w-7" aria-hidden="true" />
          </div>

          <h1 className="font-display text-2xl font-semibold tracking-tight text-white text-balance">
            กำลังปรับปรุง
          </h1>

          <p className="mt-3 max-w-[290px] text-sm leading-relaxed text-[#a6b1ca]">
            ขออภัยในความไม่สะดวก ขณะนี้กำลังปรับปรุงระบบชั่วคราว กรุณากลับมาใหม่อีกครั้งนะ
          </p>
        </div>
      </motion.main>

      {onOpenAuth && (
        <button
          type="button"
          onClick={onOpenAuth}
          aria-label="เข้าสู่ระบบผู้ดูแล"
          title="เข้าสู่ระบบผู้ดูแล"
          className="mt-6 flex min-h-[44px] min-w-[44px] items-center justify-center rounded-2xl text-[#6f7994]/50 transition-colors hover:bg-white/[0.04] hover:text-[#cbd3e6] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#d5c6ff]"
        >
          <Lock className="h-4 w-4" aria-hidden="true" />
        </button>
      )}
    </div>
  );
};
