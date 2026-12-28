'use client';

import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Pause } from 'lucide-react';

/**
 * Mind-blowing morphing hero animation:
 *  1. `headline`  -> Full bold editorial headline: "VISUALS THAT STOP THE SCROLL"
 *  2. `scrolling` -> Wraps smoothly into a glowing mobile phone screen whose feed scrolls rapidly!
 *  3. `paused`    -> SLAMS to a crisp PAUSE inside the phone with a neon "⏸ PAUSED" badge!
 *  4. Loops gracefully back to the full bold headline.
 *
 * Uses a fixed min-height stage so nothing below the headline EVER jumps!
 */
type Phase = 'headline' | 'scrolling' | 'paused';

const FEED_POSTS_BEFORE = [
  { tag: 'AD', title: 'Scroll... swipe...' },
  { tag: 'POST', title: 'Ordinary feed post' },
  { tag: 'REEL', title: 'Skip... skip...' },
  { tag: 'STORY', title: 'Same old template' },
];

const FEED_POSTS_AFTER = [
  { tag: 'AD', title: 'Another generic post' },
  { tag: 'POST', title: 'Keep scrolling...' },
];

export function StopScrollText() {
  const [phase, setPhase] = useState<Phase>('headline');

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    let cancelled = false;

    const cycle = (current: Phase) => {
      if (cancelled) return;
      if (current === 'headline') {
        timer = setTimeout(() => {
          setPhase('scrolling');
          cycle('scrolling');
        }, 2500);
      } else if (current === 'scrolling') {
        timer = setTimeout(() => {
          setPhase('paused');
          cycle('paused');
        }, 1250);
      } else {
        timer = setTimeout(() => {
          setPhase('headline');
          cycle('headline');
        }, 2400);
      }
    };

    cycle('headline');
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, []);

  const inPhone = phase === 'scrolling' || phase === 'paused';

  return (
    <div className="mt-7 flex min-h-[155px] items-center sm:min-h-[185px] lg:min-h-[205px]">
      <AnimatePresence mode="wait">
        {!inPhone ? (
          /* PHASE 1: FULL BOLD HEADLINE */
          <motion.h1
            key="hero-headline"
            initial={{ opacity: 0, scale: 0.92, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.65, borderRadius: '28px' }}
            transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
            style={{ color: 'var(--text-primary)' }}
            className="font-display text-[clamp(2.4rem,4.9vw,5.1rem)] font-extrabold uppercase leading-[0.98] tracking-[-0.04em]"
          >
            Visuals that{' '}
            <span
              style={{
                color: 'var(--accent-text)',
                textShadow: '0 0 28px var(--accent-glow)',
              }}
            >
              stop
            </span>
            <br />
            the scroll
          </motion.h1>
        ) : (
          /* PHASE 2 & 3: ENTIRE SENTENCE MORPHED INSIDE A MOBILE PHONE FRAME */
          <motion.div
            key="hero-phone"
            initial={{ opacity: 0, scale: 1.25 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 1.18 }}
            transition={{ type: 'spring', stiffness: 280, damping: 24 }}
            className="flex items-center gap-5 sm:gap-7"
            aria-label="Visuals that stop the scroll — phone feed pause demo"
          >
            {/* Sleek Mobile Phone Bezel */}
            <div
              style={{
                borderColor: phase === 'paused' ? 'var(--accent)' : 'var(--border-subtle)',
                boxShadow:
                  phase === 'paused'
                    ? '0 22px 55px rgba(0,0,0,0.45), 0 0 36px var(--accent-glow)'
                    : '0 18px 45px rgba(0,0,0,0.35)',
              }}
              className="relative h-[196px] w-[122px] shrink-0 overflow-hidden rounded-[22px] border-[3px] bg-[#090B10] transition-all duration-300"
            >
              {/* Dynamic Island Notch */}
              <div className="absolute left-1/2 top-1.5 z-30 h-2.5 w-11 -translate-x-1/2 rounded-full bg-black/90 ring-1 ring-white/10" />

              {/* Scrolling / Paused Feed Stream (exact pixel math centers hero card) */}
              <motion.div
                initial={{ y: 0 }}
                animate={
                  phase === 'scrolling'
                    ? { y: [0, -172, -159] }
                    : { y: -159 }
                }
                transition={
                  phase === 'scrolling'
                    ? { duration: 1.15, times: [0, 0.82, 1], ease: [0.22, 1, 0.36, 1] }
                    : { duration: 0.15 }
                }
                className="flex flex-col gap-2 px-2 pt-[26px]"
              >
                {FEED_POSTS_BEFORE.map((post, idx) => (
                  <div
                    key={`b-${idx}`}
                    className="flex h-[36px] shrink-0 flex-col justify-center rounded-lg border border-white/10 bg-white/[0.06] px-2 text-left"
                  >
                    <span className="block font-ui text-[7px] font-bold uppercase tracking-widest text-white/45">
                      {post.tag}
                    </span>
                    <span className="block truncate text-[8px] text-white/55">
                      {post.title}
                    </span>
                  </div>
                ))}

                {/* HERO POST THAT STOPS THE SCROLL (DEAD-CENTER AT y = -159) */}
                <motion.div
                  animate={
                    phase === 'paused'
                      ? { scale: [1, 1.03, 1] }
                      : { scale: 1 }
                  }
                  transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                  style={{
                    borderColor: 'var(--accent)',
                    background: 'var(--accent)',
                    color: 'var(--accent-ink)',
                  }}
                  className="flex h-[104px] shrink-0 flex-col justify-between rounded-xl border-2 p-2.5 shadow-lg"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-ui text-[8px] font-black uppercase tracking-wider opacity-80">
                      MOMIN
                    </span>
                    <span className="h-1.5 w-1.5 rounded-full bg-current" />
                  </div>
                  <p className="font-display text-[10.5px] font-extrabold uppercase leading-[1.08] tracking-tight">
                    Visuals that stop the scroll
                  </p>
                  <div className="flex items-center gap-1 font-ui text-[7px] font-bold uppercase tracking-widest opacity-85">
                    <Pause className="h-2.5 w-2.5 fill-current" />
                    Paused
                  </div>
                </motion.div>

                {FEED_POSTS_AFTER.map((post, idx) => (
                  <div
                    key={`a-${idx}`}
                    className="flex h-[36px] shrink-0 flex-col justify-center rounded-lg border border-white/10 bg-white/[0.06] px-2 text-left"
                  >
                    <span className="block font-ui text-[7px] font-bold uppercase tracking-widest text-white/45">
                      {post.tag}
                    </span>
                    <span className="block truncate text-[8px] text-white/55">
                      {post.title}
                    </span>
                  </div>
                ))}
              </motion.div>

              {/* Soft Top & Bottom Screen Vignette */}
              <div className="pointer-events-none absolute inset-x-0 top-0 h-5 bg-gradient-to-b from-[#090B10] to-transparent" />
              <div className="pointer-events-none absolute inset-x-0 bottom-0 h-5 bg-gradient-to-t from-[#090B10] to-transparent" />

              {/* Home Indicator Bar */}
              <div className="absolute bottom-1.5 left-1/2 z-30 h-0.5 w-8 -translate-x-1/2 rounded-full bg-white/45" />
            </div>

            {/* Live Companion Caption beside the Phone */}
            <div className="space-y-2.5">
              <motion.div
                animate={{
                  scale: phase === 'paused' ? [0.95, 1.05, 1] : 1,
                  opacity: 1,
                }}
                style={{
                  borderColor: phase === 'paused' ? 'var(--accent)' : 'var(--border-subtle)',
                  background: phase === 'paused' ? 'var(--accent-soft)' : 'transparent',
                  color: phase === 'paused' ? 'var(--accent-text)' : 'var(--text-secondary)',
                }}
                className="inline-flex items-center gap-2 rounded-full border px-3 py-1 font-ui text-[11px] font-bold uppercase tracking-[0.18em]"
              >
                {phase === 'paused' ? (
                  <>
                    <Pause className="h-3 w-3 fill-current" />
                    Scroll Stopped
                  </>
                ) : (
                  <>
                    <span className="h-2 w-2 animate-ping rounded-full bg-current" />
                    Scrolling Feed...
                  </>
                )}
              </motion.div>

              <p
                style={{ color: 'var(--text-primary)' }}
                className="max-w-xs font-display text-lg font-bold leading-snug sm:text-2xl"
              >
                {phase === 'paused'
                  ? 'That exact pause is what I design for your brand.'
                  : 'People scroll fast until something grabs their eye.'}
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
