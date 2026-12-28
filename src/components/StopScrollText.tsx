'use client';

import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';

/**
 * Bulletproof kinetic headline animation for "VISUALS THAT STOP THE SCROLL".
 * - Uses solid theme accent color (never text-transparent + bg-clip-text inside AnimatePresence!)
 *   so STOP is ALWAYS 100% crisp & visible on every browser, theme, and color preset.
 * - Rapidly scrolls through 4-letter noise words (SKIP -> PASS -> BLUR -> FAST) then BRAKES hard on STOP!
 */
const SEQUENCE = ['SKIP', 'PASS', 'BLUR', 'FAST', 'STOP'];

export function StopScrollText() {
  const [step, setStep] = useState(4); // Start cleanly on "STOP"
  const [stopped, setStopped] = useState(true);

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    let cancelled = false;

    const tick = (current: number) => {
      if (cancelled) return;
      if (current === SEQUENCE.length - 1) {
        setStopped(true);
        timer = setTimeout(() => {
          if (cancelled) return;
          setStopped(false);
          setStep(0);
          tick(0);
        }, 2300);
      } else {
        const delay = current === SEQUENCE.length - 2 ? 200 : 120;
        timer = setTimeout(() => {
          if (cancelled) return;
          const next = current + 1;
          setStep(next);
          tick(next);
        }, delay);
      }
    };

    tick(4);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, []);

  const word = SEQUENCE[step];

  return (
    <h1 className="mt-7 font-display text-[clamp(2.4rem,4.9vw,5.1rem)] font-extrabold uppercase leading-[1.02] tracking-[-0.04em] text-[#F5F4EF]">
      Visuals that{' '}
      <span className="relative inline-block overflow-hidden align-bottom" style={{ minWidth: '3.6ch' }}>
        <AnimatePresence mode="wait" initial={false}>
          <motion.span
            key={word}
            initial={{ y: '65%', opacity: 0.2 }}
            animate={
              stopped
                ? { y: '0%', opacity: 1, scale: 1 }
                : { y: '0%', opacity: 0.78, scale: 1 }
            }
            exit={{ y: '-65%', opacity: 0 }}
            transition={
              stopped
                ? { type: 'spring', stiffness: 450, damping: 24 }
                : { duration: 0.09, ease: 'easeOut' }
            }
            style={{
              display: 'inline-block',
              color: stopped ? 'var(--accent)' : 'var(--text-secondary)',
              textShadow: stopped ? '0 0 28px var(--accent-glow)' : 'none',
            }}
          >
            {word}
          </motion.span>
        </AnimatePresence>

        {/* Crisp electric underline flashes when braking on STOP */}
        <motion.span
          animate={{ scaleX: stopped ? 1 : 0, opacity: stopped ? 1 : 0 }}
          transition={{ duration: 0.22, ease: 'easeOut' }}
          style={{
            transformOrigin: '0% 50%',
            background: 'linear-gradient(90deg, var(--accent), var(--accent-cyan))',
          }}
          className="absolute bottom-0 left-0 right-0 h-[4px] rounded-full"
          aria-hidden="true"
        />
      </span>
      <br />
      the scroll
    </h1>
  );
}
