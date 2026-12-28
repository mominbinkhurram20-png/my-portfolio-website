'use client';

import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';

/**
 * Literal kinetic animation for "VISUALS THAT STOP THE SCROLL":
 * - Fast vertical feed scroll flips through NOISE words (SWIPE -> SKIP -> SCROLL -> BLUR...)
 * - Then SLAMS to a crisp magnetic brake on "STOP" with a neon highlight flash!
 * - Holds cleanly for 2.3s so the viewer feels the pause, then loops smoothly.
 */
const SEQUENCE = ['SKIP', 'PASS', 'BLUR', 'FAST', 'STOP'];

export function StopScrollText() {
  const [step, setStep] = useState(5); // Start cleanly on "STOP"
  const [stopped, setStopped] = useState(true);

  useEffect(() => {
    let timeout: ReturnType<typeof setTimeout>;

    const runLoop = (current: number) => {
      if (current === SEQUENCE.length - 1) {
        // Brake & hold dramatically on "STOP"
        setStopped(true);
        timeout = setTimeout(() => {
          setStopped(false);
          setStep(0);
          runLoop(0);
        }, 2300);
      } else {
        // Rapidly "scroll" past noisy words before slamming to STOP
        const delay = current === SEQUENCE.length - 2 ? 220 : 120;
        timeout = setTimeout(() => {
          const next = current + 1;
          setStep(next);
          runLoop(next);
        }, delay);
      }
    };

    runLoop(5);
    return () => clearTimeout(timeout);
  }, []);

  const word = SEQUENCE[step];

  return (
    <h1 className="mt-7 font-display text-[clamp(2.4rem,4.9vw,5.1rem)] font-extrabold uppercase leading-[0.98] tracking-[-0.04em] text-[#F5F4EF]">
      Visuals that{' '}
      <span className="relative inline-flex min-w-[3.1ch] items-center justify-center overflow-hidden align-bottom">
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.span
            key={word}
            initial={{ y: '75%', opacity: 0.25 }}
            animate={
              stopped
                ? { y: '0%', opacity: 1, scale: [1.12, 0.98, 1] }
                : { y: '0%', opacity: 0.85 }
            }
            exit={{ y: '-85%', opacity: 0 }}
            transition={
              stopped
                ? { type: 'spring', stiffness: 420, damping: 24 }
                : { duration: 0.11, ease: 'easeOut' }
            }
            className={
              stopped
                ? 'inline-block bg-gradient-to-r from-[#C6FF00] to-[#00E5FF] bg-clip-text text-transparent drop-shadow-[0_0_24px_var(--accent-glow)]'
                : 'inline-block text-[#9CA3AF]/70'
            }
          >
            {word}
          </motion.span>
        </AnimatePresence>

        {/* Crisp glowing underline flashes right as it BRAKES on STOP */}
        <motion.span
          animate={{ scaleX: stopped ? 1 : 0, opacity: stopped ? 1 : 0 }}
          transition={{ duration: 0.22, ease: 'easeOut' }}
          style={{ transformOrigin: '0% 50%' }}
          className="absolute bottom-0 left-0 right-0 h-[4px] rounded-full bg-gradient-to-r from-[#C6FF00] to-[#00E5FF]"
          aria-hidden="true"
        />
      </span>
      <br />
      the scroll
    </h1>
  );
}
