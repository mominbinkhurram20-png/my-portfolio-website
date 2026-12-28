'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Pause } from 'lucide-react';

interface StopScrollTextProps {
  fullName: string;
  experienceYears: string;
}

/**
 * Side-by-side persistent Hero Showcase:
 *  - LEFT:  Large mobile phone bezel pops in and stays put, continuously looping
 *           a fast feed scroll that slams to a crisp PAUSE dead-center on the
 *           "Visuals that stop the scroll" card.
 *  - RIGHT: Name, title, experience, and pitch paragraph fade in cleanly alongside
 *           the phone (no full-headline morph/replacement).
 *
 * Exact vertical pixel math (lg phone inner height = 308px, center = 154px):
 *   pt = 28px
 *   4 cards * 52px + 4 gaps * 10px = 208 + 40 = 248px
 *   Hero card starts at y = 28 + 248 = 276px, height = 156px -> center = 354px
 *   To center hero card inside 308px screen: translateY = 154 - 354 = -200px!
 *   (Slightly smaller mobile breakpoint uses a matching scaled ratio inside overflow-hidden.)
 */
type FeedPhase = 'scrolling' | 'paused';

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

export function StopScrollText({ fullName, experienceYears }: StopScrollTextProps) {
  const [feedPhase, setFeedPhase] = useState<FeedPhase>('scrolling');
  const [cycleKey, setCycleKey] = useState(0);

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    let cancelled = false;

    const run = (current: FeedPhase) => {
      if (cancelled) return;
      if (current === 'scrolling') {
        timer = setTimeout(() => {
          setFeedPhase('paused');
          run('paused');
        }, 1250);
      } else {
        timer = setTimeout(() => {
          setFeedPhase('scrolling');
          setCycleKey((k) => k + 1);
          run('scrolling');
        }, 2800);
      }
    };

    run('scrolling');
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, []);

  const isPaused = feedPhase === 'paused';

  return (
    <div className="mt-7 flex flex-col items-start gap-7 sm:flex-row sm:items-center sm:gap-8 lg:gap-10">
      {/* LEFT: Larger Persistent Mobile Phone Frame (pops in once & stays!) */}
      <motion.div
        initial={{ opacity: 0, scale: 0.72, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ type: 'spring', stiffness: 260, damping: 20, delay: 0.08 }}
        className="relative shrink-0"
        aria-label="Visuals that stop the scroll — live mobile feed demo"
      >
        <div
          style={{
            borderColor: isPaused ? 'var(--accent)' : 'var(--border-subtle)',
            boxShadow: isPaused
              ? '0 28px 65px rgba(0,0,0,0.48), 0 0 42px var(--accent-glow)'
              : '0 22px 50px rgba(0,0,0,0.36)',
          }}
          className="relative h-[304px] w-[178px] overflow-hidden rounded-[30px] border-[3.5px] bg-[#090B10] transition-[border-color,box-shadow] duration-300 sm:h-[314px] sm:w-[184px]"
        >
          {/* Side hardware highlight buttons */}
          <div className="pointer-events-none absolute -left-[4px] top-16 h-6 w-[2px] rounded-full bg-white/15" />
          <div className="pointer-events-none absolute -left-[4px] top-24 h-9 w-[2px] rounded-full bg-white/15" />

          {/* Dynamic Island Notch */}
          <div className="absolute left-1/2 top-2 z-30 h-3.5 w-14 -translate-x-1/2 rounded-full bg-black/95 ring-1 ring-white/12" />

          {/* Feed Stream (key resets cleanly on each loop) */}
          <motion.div
            key={cycleKey}
            initial={{ y: 0 }}
            animate={
              isPaused
                ? { y: -200 }
                : { y: [0, -216, -200] }
            }
            transition={
              isPaused
                ? { duration: 0.16, ease: 'easeOut' }
                : { duration: 1.18, times: [0, 0.82, 1], ease: [0.22, 1, 0.36, 1] }
            }
            className="flex flex-col gap-[10px] px-2.5 pt-[28px]"
          >
            {FEED_POSTS_BEFORE.map((post, idx) => (
              <div
                key={`b-${idx}`}
                className="flex h-[52px] shrink-0 flex-col justify-center rounded-xl border border-white/10 bg-white/[0.06] px-3 text-left"
              >
                <span className="block font-ui text-[8px] font-bold uppercase tracking-[0.18em] text-white/45">
                  {post.tag}
                </span>
                <span className="mt-0.5 block truncate text-[10px] text-white/55">
                  {post.title}
                </span>
              </div>
            ))}

            {/* HERO POST — STOPS DEAD-CENTER IN THE PHONE */}
            <motion.div
              animate={isPaused ? { scale: [1, 1.035, 1] } : { scale: 1 }}
              transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
              style={{
                borderColor: 'var(--accent)',
                background: 'var(--accent)',
                color: 'var(--accent-ink)',
              }}
              className="flex h-[156px] shrink-0 flex-col justify-between rounded-2xl border-2 p-3.5 shadow-xl"
            >
              <div className="flex items-center justify-between">
                <span className="font-ui text-[9px] font-black uppercase tracking-[0.18em] opacity-80">
                  MOMIN
                </span>
                <span className="h-2 w-2 rounded-full bg-current" />
              </div>

              <p className="font-display text-[17px] font-extrabold uppercase leading-[1.06] tracking-[-0.02em]">
                Visuals that stop the scroll
              </p>

              <div className="flex items-center gap-1.5 font-ui text-[9px] font-bold uppercase tracking-[0.18em] opacity-90">
                <Pause className="h-3 w-3 fill-current" />
                {isPaused ? 'Paused' : 'Stopping...'}
              </div>
            </motion.div>

            {FEED_POSTS_AFTER.map((post, idx) => (
              <div
                key={`a-${idx}`}
                className="flex h-[52px] shrink-0 flex-col justify-center rounded-xl border border-white/10 bg-white/[0.06] px-3 text-left"
              >
                <span className="block font-ui text-[8px] font-bold uppercase tracking-[0.18em] text-white/45">
                  {post.tag}
                </span>
                <span className="mt-0.5 block truncate text-[10px] text-white/55">
                  {post.title}
                </span>
              </div>
            ))}
          </motion.div>

          {/* Top & Bottom Vignettes */}
          <div className="pointer-events-none absolute inset-x-0 top-0 h-7 bg-gradient-to-b from-[#090B10] to-transparent" />
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-7 bg-gradient-to-t from-[#090B10] to-transparent" />

          {/* Home Indicator Bar */}
          <div className="absolute bottom-2 left-1/2 z-30 h-1 w-12 -translate-x-1/2 rounded-full bg-white/45" />
        </div>
      </motion.div>

      {/* RIGHT: Persistent Name, Title, Experience & Pitch with Smooth Fade-In */}
      <div className="max-w-md space-y-3.5">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.16, ease: [0.22, 1, 0.36, 1] }}
        >
          <span
            style={{
              borderColor: isPaused ? 'var(--accent)' : 'var(--border-subtle)',
              background: isPaused ? 'var(--accent-soft)' : 'transparent',
              color: isPaused ? 'var(--accent-text)' : 'var(--text-secondary)',
            }}
            className="inline-flex items-center gap-2 rounded-full border px-3 py-1 font-ui text-[10px] font-bold uppercase tracking-[0.18em] transition-colors duration-300"
          >
            {isPaused ? (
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
          </span>
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.24, ease: [0.22, 1, 0.36, 1] }}
          style={{ color: 'var(--text-primary)' }}
          className="font-display text-3xl font-extrabold leading-[1.08] tracking-[-0.03em] sm:text-4xl lg:text-[2.65rem]"
        >
          Hi, I&apos;m{' '}
          <span
            style={{
              color: 'var(--accent-text)',
              textShadow: '0 0 26px var(--accent-glow)',
            }}
            className="block sm:inline"
          >
            {fullName}
          </span>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.38, ease: [0.22, 1, 0.36, 1] }}
          style={{ color: 'var(--text-primary)' }}
          className="font-ui text-xs font-semibold uppercase tracking-[0.18em] opacity-85"
        >
          Graphic Designer &amp; Visual Creative &nbsp;·&nbsp; {experienceYears} Experience
        </motion.p>

        <motion.p
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, delay: 0.52, ease: [0.22, 1, 0.36, 1] }}
          style={{ color: 'var(--text-secondary)' }}
          className="text-sm leading-relaxed sm:text-base"
        >
          Your brand gets one second to earn attention online. I design scroll-stopping campaigns, motion reels, and bold identities that make people pause, trust your brand, and actually reach out to work with you.
        </motion.p>
      </div>
    </div>
  );
}
