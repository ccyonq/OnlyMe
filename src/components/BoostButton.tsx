import React, { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Heart } from 'lucide-react';

interface BoostButtonProps {
  count: number;
  onBoost: () => Promise<void> | void;
}

interface FloatingHeart {
  id: number;
  xOffset: number;
}

export const BoostButton: React.FC<BoostButtonProps> = ({ count, onBoost }) => {
  const [hearts, setHearts] = useState<FloatingHeart[]>([]);
  const [justBoosted, setJustBoosted] = useState(false);

  const handleClick = async () => {
    const id = Date.now() + Math.random();
    const xOffset = Math.round((Math.random() - 0.5) * 68);
    setHearts((prev) => [...prev.slice(-6), { id, xOffset }]);
    setJustBoosted(true);

    window.setTimeout(() => {
      setHearts((prev) => prev.filter((item) => item.id !== id));
    }, 850);

    window.setTimeout(() => {
      setJustBoosted(false);
    }, 220);

    await onBoost();
  };

  return (
    <div className="relative">
      {/* Floating heart particles */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 -top-2 flex justify-center overflow-visible"
      >
        <AnimatePresence>
          {hearts.map((heart) => (
            <motion.span
              key={heart.id}
              initial={{ opacity: 0.95, y: 8, x: heart.xOffset, scale: 0.7 }}
              animate={{ opacity: 0, y: -44, x: heart.xOffset * 1.35, scale: 1.2 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.75, ease: 'easeOut' }}
              className="absolute text-base select-none"
            >
              ❤️
            </motion.span>
          ))}
        </AnimatePresence>
      </div>

      <motion.button
        type="button"
        whileTap={{ scale: 0.97 }}
        onClick={handleClick}
        aria-label={`ส่งกำลังใจ (วันนี้ ${count} ครั้ง)`}
        className="group relative flex min-h-[54px] w-full items-center justify-center gap-2.5 overflow-hidden rounded-3xl border border-[#ffb5a7]/30 bg-gradient-to-r from-[#ffb5a7]/[0.16] via-[#ffcad4]/[0.15] to-[#d5c6ff]/[0.16] px-5 py-3.5 font-display text-[15px] font-semibold text-white shadow-[0_14px_30px_-18px_rgba(255,181,167,0.45)] backdrop-blur-xl transition-all duration-150 hover:border-[#ffb5a7]/45 hover:from-[#ffb5a7]/[0.22] hover:to-[#d5c6ff]/[0.22] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ffb5a7]"
      >
        <Heart
          className={`h-4.5 w-4.5 transition-transform duration-150 ${
            justBoosted
              ? 'scale-125 fill-[#ffb5a7] text-[#ffb5a7]'
              : 'fill-[#ffb5a7]/80 text-[#ffb5a7] group-hover:scale-110'
          }`}
          aria-hidden="true"
        />
        <span className="whitespace-nowrap">ส่งกำลังใจ</span>
        <span className="rounded-xl bg-white/[0.11] px-2.5 py-0.5 text-sm font-semibold tabular-nums text-[#ffe6e2]">
          ({count})
        </span>
      </motion.button>
    </div>
  );
};
