'use client';

import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';

const STATUS_WORDS = ['LOADING STUDIO', 'CURATING VISUALS', 'ENTERING'];

/**
 * Sleek ~1.4s cinematic entering curtain shown once per browser session.
 * Uses active theme accent variables so it automatically matches any color preset!
 */
export function Preloader() {
  const [visible, setVisible] = useState(false);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    try {
      if (window.sessionStorage.getItem('momin-entered')) {
        return;
      }
      window.sessionStorage.setItem('momin-entered', '1');
    } catch {
      // ignore storage errors
    }

    setVisible(true);
    document.body.style.overflow = 'hidden';

    const start = performance.now();
    const duration = 1250;
    let rafId = 0;

    const tick = (now: number) => {
      const elapsed = now - start;
      const pct = Math.min(100, Math.round((elapsed / duration) * 100));
      setProgress(pct);
      if (pct < 100) {
        rafId = requestAnimationFrame(tick);
      } else {
        setTimeout(() => {
          setVisible(false);
          document.body.style.overflow = '';
        }, 240);
      }
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      document.body.style.overflow = '';
    };
  }, []);

  const statusText =
    progress < 40
      ? STATUS_WORDS[0]
      : progress < 82
        ? STATUS_WORDS[1]
        : STATUS_WORDS[2];

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="studio-preloader"
          initial={{ y: 0 }}
          exit={{ y: '-100%' }}
          transition={{ duration: 0.72, ease: [0.76, 0, 0.24, 1] }}
          className="fixed inset-0 z-[9999] flex flex-col items-center justify-center bg-[#090B10] px-6 text-[#F5F4EF]"
          aria-hidden="true"
        >
          {/* Ambient glow */}
          <div className="pointer-events-none absolute h-72 w-72 rounded-full bg-[#C6FF00]/12 blur-[120px]" />

          {/* Animated Orbital Monogram */}
          <div className="relative flex h-28 w-28 items-center justify-center">
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 2.2, repeat: Infinity, ease: 'linear' }}
              className="absolute inset-0 rounded-full border border-dashed border-[#C6FF00]/45"
            />
            <motion.div
              animate={{ scale: [0.92, 1.06, 0.92], opacity: [0.35, 0.85, 0.35] }}
              transition={{ duration: 1.4, repeat: Infinity, ease: 'easeInOut' }}
              className="absolute inset-2 rounded-full border border-[#00E5FF]/40"
            />
            <span className="font-editorial text-5xl leading-none tracking-wider text-[#C6FF00] drop-shadow-[0_0_24px_var(--accent-glow)]">
              M
            </span>
          </div>

          {/* Live Counter */}
          <div className="mt-8 flex items-baseline gap-2">
            <span className="font-editorial text-6xl leading-none tabular-nums text-[#F5F4EF] sm:text-7xl">
              {String(progress).padStart(2, '0')}
            </span>
            <span className="font-ui text-lg font-bold text-[#C6FF00]">%</span>
          </div>

          {/* Progress Rail */}
          <div className="mt-5 h-[3px] w-60 overflow-hidden rounded-full bg-white/10 sm:w-72">
            <motion.div
              style={{ width: `${progress}%` }}
              className="h-full rounded-full bg-gradient-to-r from-[#C6FF00] to-[#00E5FF] shadow-[0_0_16px_var(--accent-glow)]"
            />
          </div>

          {/* Status Label */}
          <motion.p
            key={statusText}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-4 font-ui text-[11px] font-semibold uppercase tracking-[0.3em] text-[#9CA3AF]"
          >
            {statusText}
          </motion.p>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
