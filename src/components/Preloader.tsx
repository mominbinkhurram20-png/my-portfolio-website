'use client';

import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';

/**
 * Signature Graphic-Designer "Draw START & Click" Preloader!
 * Runs on EVERY full page load / browser reload (never skipped by sessionStorage).
 *
 * Choreography (~2.1s):
 *  0.00s - 0.30s : Cursor glides in to top-left corner of marquee
 *  0.30s - 0.85s : Cursor drags diagonally, drawing a Photoshop/Figma rectangle + corner handles
 *  0.85s - 1.25s : Bold "START" button reveals inside the rectangle; cursor moves to center
 *  1.25s - 1.55s : Cursor presses down (click squash + expanding ripple ring!)
 *  1.55s - 2.10s : Curtain lifts smoothly revealing the portfolio!
 */
export function Preloader() {
  const [phase, setPhase] = useState<'draw' | 'reveal' | 'click' | 'done'>('draw');
  const [mounted, setMounted] = useState(true);

  useEffect(() => {
    document.body.style.overflow = 'hidden';

    const t1 = setTimeout(() => setPhase('reveal'), 880);
    const t2 = setTimeout(() => setPhase('click'), 1320);
    const t3 = setTimeout(() => {
      setPhase('done');
      document.body.style.overflow = '';
    }, 1680);

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
      document.body.style.overflow = '';
    };
  }, []);

  if (!mounted) return null;

  const isVisible = phase !== 'done';

  // Target rectangle dimensions: 240px x 84px centered on screen
  const rectW = 240;
  const rectH = 84;

  // Cursor path relative to rectangle center (0, 0)
  const cursorAnim =
    phase === 'draw'
      ? { x: [-rectW / 2 - 40, -rectW / 2, rectW / 2], y: [-rectH / 2 - 30, -rectH / 2, rectH / 2], scale: 1 }
      : phase === 'reveal'
        ? { x: 8, y: 8, scale: 1 }
        : { x: 8, y: 8, scale: [1, 0.78, 1] };

  const cursorTransition =
    phase === 'draw'
      ? { duration: 0.85, times: [0, 0.22, 1], ease: [0.22, 1, 0.36, 1] as const }
      : phase === 'reveal'
        ? { duration: 0.4, ease: [0.22, 1, 0.36, 1] as const }
        : { duration: 0.28, ease: 'easeInOut' as const };

  return (
    <AnimatePresence onExitComplete={() => setMounted(false)}>
      {isVisible && (
        <motion.div
          key="cursor-start-preloader"
          initial={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, scale: 1.06 }}
          transition={{ duration: 0.5, ease: [0.76, 0, 0.24, 1] }}
          style={{ backgroundColor: 'var(--bg-main)', color: 'var(--text-primary)' }}
          className="fixed inset-0 z-[9999] flex flex-col items-center justify-center editorial-grid"
          aria-hidden="true"
        >
          {/* Ambient glow */}
          <div
            className="pointer-events-none absolute h-80 w-80 rounded-full blur-[130px]"
            style={{ background: 'var(--accent-soft)' }}
          />

          {/* Stage centered at (0,0) */}
          <div className="relative flex items-center justify-center" style={{ width: rectW, height: rectH }}>
            {/* Drawn Designer Marquee Rectangle */}
            <motion.div
              initial={{ width: 0, height: 0, opacity: 0 }}
              animate={{
                width: rectW,
                height: rectH,
                opacity: 1,
                scale: phase === 'click' ? [1, 0.94, 1.04] : 1,
              }}
              transition={
                phase === 'draw'
                  ? { duration: 0.68, delay: 0.18, ease: [0.22, 1, 0.36, 1] }
                  : { duration: 0.28, ease: 'easeOut' }
              }
              style={{
                position: 'absolute',
                left: 0,
                top: 0,
                borderColor: 'var(--accent)',
                background: phase === 'draw' ? 'var(--accent-soft)' : 'var(--accent)',
                boxShadow: phase === 'draw' ? 'none' : '0 0 42px var(--accent-glow)',
              }}
              className="flex items-center justify-center overflow-hidden rounded-xl border-2 transition-colors duration-300"
            >
              {/* START Label revealed once box is drawn */}
              <motion.span
                initial={{ opacity: 0, scale: 0.8, y: 8 }}
                animate={{
                  opacity: phase === 'draw' ? 0 : 1,
                  scale: phase === 'draw' ? 0.8 : 1,
                  y: phase === 'draw' ? 8 : 0,
                }}
                transition={{ duration: 0.26, ease: [0.22, 1, 0.36, 1] }}
                style={{ color: 'var(--accent-ink)' }}
                className="font-display text-2xl font-extrabold uppercase tracking-[0.22em]"
              >
                START
              </motion.span>
            </motion.div>

            {/* Figma/Photoshop Corner Anchor Handles */}
            {phase === 'draw' && (
              <>
                {[
                  'left-[-4px] top-[-4px]',
                  'right-[-4px] top-[-4px]',
                  'left-[-4px] bottom-[-4px]',
                  'right-[-4px] bottom-[-4px]',
                ].map((pos, idx) => (
                  <motion.span
                    key={pos}
                    initial={{ scale: 0, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ delay: 0.22 + idx * 0.08 }}
                    style={{ borderColor: 'var(--accent)', backgroundColor: 'var(--bg-main)' }}
                    className={`pointer-events-none absolute h-2.5 w-2.5 border-2 ${pos}`}
                  />
                ))}
                {/* Live size readout pill */}
                <motion.span
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.35 }}
                  style={{ background: 'var(--accent)', color: 'var(--accent-ink)' }}
                  className="pointer-events-none absolute -bottom-7 right-0 rounded px-1.5 py-0.5 font-mono text-[10px] font-bold"
                >
                  240 × 84
                </motion.span>
              </>
            )}

            {/* Expanding Click Ripple Ring */}
            {phase === 'click' && (
              <motion.span
                initial={{ scale: 0.3, opacity: 0.9 }}
                animate={{ scale: 2.6, opacity: 0 }}
                transition={{ duration: 0.42, ease: 'easeOut' }}
                style={{ borderColor: 'var(--accent)' }}
                className="pointer-events-none absolute h-14 w-14 rounded-full border-2"
              />
            )}

            {/* Animated Designer Mouse Cursor Arrow */}
            <motion.div
              animate={cursorAnim}
              transition={cursorTransition}
              className="pointer-events-none absolute z-30 drop-shadow-[0_4px_12px_rgba(0,0,0,0.8)]"
            >
              <svg width="30" height="30" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path
                  d="M4 3L20 11.5L12.5 13.8L9.8 21L4 3Z"
                  fill="#FFFFFF"
                  stroke="#090B10"
                  strokeWidth="1.6"
                  strokeLinejoin="round"
                />
              </svg>
            </motion.div>
          </div>

          {/* Subtle Designer Tag */}
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.65 }}
            transition={{ delay: 0.2 }}
            className="mt-14 font-ui text-[11px] uppercase tracking-[0.28em] text-[#9CA3AF]"
          >
            Momin bin Khurram
          </motion.p>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
