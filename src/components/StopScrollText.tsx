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
 *  - RIGHT: Bold Typewriter intro synced to start RIGHT as Preloader lifts (~1.75s):
 *             1. "Hi, I'm " + accented full name types out with a glowing cursor.
 *             2. Role + Experience line types out right after.
 *             3. Pitch paragraph glides in cleanly underneath.
 *           Ghost-layered text prevents ANY layout shift while typing!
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

const INTRO_DELAY_MS = 1750; // Synced with Preloader curtain lift (1680ms)

export function StopScrollText({ fullName, experienceYears }: StopScrollTextProps) {
  const [feedPhase, setFeedPhase] = useState<FeedPhase>('scrolling');
  const [cycleKey, setCycleKey] = useState(0);

  // Typewriter state
  const prefixText = "Hi, I'm ";
  const fullGreeting = `${prefixText}${fullName}`;
  const subtitleText = `Graphic Designer & Visual Creative · ${experienceYears} Experience`;

  const [greetingCount, setGreetingCount] = useState(0);
  const [subtitleCount, setSubtitleCount] = useState(0);
  const [showParagraph, setShowParagraph] = useState(false);

  // Continuous phone feed loop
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

  // Typewriter sequence (waits for Preloader to finish so visitor sees every keystroke!)
  useEffect(() => {
    let cancelled = false;
    let greetingInterval: ReturnType<typeof setInterval> | undefined;
    let subtitleInterval: ReturnType<typeof setInterval> | undefined;

    const startTimer = setTimeout(() => {
      let g = 0;
      greetingInterval = setInterval(() => {
        if (cancelled) return;
        g += 1;
        setGreetingCount(g);
        if (g >= fullGreeting.length) {
          clearInterval(greetingInterval);
          // Brief cinematic pause before typing role line
          setTimeout(() => {
            if (cancelled) return;
            let s = 0;
            subtitleInterval = setInterval(() => {
              if (cancelled) return;
              s += 1;
              setSubtitleCount(s);
              if (s >= subtitleText.length) {
                clearInterval(subtitleInterval);
                setShowParagraph(true);
              }
            }, 22);
          }, 140);
        }
      }, 48);
    }, INTRO_DELAY_MS);

    return () => {
      cancelled = true;
      clearTimeout(startTimer);
      if (greetingInterval) clearInterval(greetingInterval);
      if (subtitleInterval) clearInterval(subtitleInterval);
    };
  }, [fullGreeting, subtitleText]);

  const isPaused = feedPhase === 'paused';
  const typedPrefix = fullGreeting.slice(0, Math.min(greetingCount, prefixText.length));
  const typedName =
    greetingCount > prefixText.length
      ? fullGreeting.slice(prefixText.length, greetingCount)
      : '';
  const greetingDone = greetingCount >= fullGreeting.length;
  const typedSubtitle = subtitleText.slice(0, subtitleCount);

  return (
    <div className="mt-7 flex flex-col items-start gap-7 sm:flex-row sm:items-center sm:gap-8 lg:gap-10">
      {/* LEFT: Larger Persistent Mobile Phone Frame (pops in & stays put!) */}
      <motion.div
        initial={{ opacity: 0, scale: 0.72, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ type: 'spring', stiffness: 260, damping: 20, delay: 1.55 }}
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
            animate={isPaused ? { y: -200 } : { y: [0, -216, -200] }}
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

      {/* RIGHT: Persistent Name, Title, Experience & Pitch — Bold Typewriter Effect */}
      <div className="max-w-md space-y-3.5">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 1.62, ease: [0.22, 1, 0.36, 1] }}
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

        {/* Line 1: Ghost-layered Typewriter Headline (0 layout shift!) */}
        <div className="relative">
          <h1
            aria-label={fullGreeting}
            className="pointer-events-none select-none font-display text-3xl font-extrabold leading-[1.08] tracking-[-0.03em] opacity-0 sm:text-4xl lg:text-[2.65rem]"
          >
            {prefixText}
            <span className="block sm:inline">{fullName}</span>
          </h1>
          <div
            aria-hidden="true"
            style={{ color: 'var(--text-primary)' }}
            className="absolute inset-0 font-display text-3xl font-extrabold leading-[1.08] tracking-[-0.03em] sm:text-4xl lg:text-[2.65rem]"
          >
            {typedPrefix}
            <span
              style={{
                color: 'var(--accent-text)',
                textShadow: '0 0 26px var(--accent-glow)',
              }}
              className="block sm:inline"
            >
              {typedName}
              {!greetingDone && (
                <span
                  style={{
                    backgroundColor: 'var(--accent)',
                    boxShadow: '0 0 12px var(--accent-glow)',
                  }}
                  className="ml-0.5 inline-block h-[0.86em] w-[3px] animate-pulse rounded-sm align-middle"
                />
              )}
            </span>
          </div>
        </div>

        {/* Line 2: Ghost-layered Typewriter Role + Experience */}
        <div className="relative">
          <p
            aria-label={subtitleText}
            className="pointer-events-none select-none font-ui text-xs font-semibold uppercase tracking-[0.18em] opacity-0"
          >
            {subtitleText}
          </p>
          <p
            aria-hidden="true"
            style={{ color: 'var(--text-primary)' }}
            className="absolute inset-0 font-ui text-xs font-semibold uppercase tracking-[0.18em] opacity-90"
          >
            {typedSubtitle}
            {greetingDone && (
              <span
                style={{
                  backgroundColor: 'var(--accent)',
                  boxShadow: '0 0 10px var(--accent-glow)',
                }}
                className="ml-1 inline-block h-[1em] w-[2px] animate-pulse rounded-sm align-middle"
              />
            )}
          </p>
        </div>

        {/* Line 3: Smooth Editorial Fade-In Pitch */}
        <motion.p
          initial={{ opacity: 0, y: 12 }}
          animate={showParagraph ? { opacity: 1, y: 0 } : { opacity: 0, y: 12 }}
          transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
          style={{ color: 'var(--text-secondary)' }}
          className="pt-1 text-sm leading-relaxed sm:text-base"
        >
          Your brand gets one second to earn attention online. I design scroll-stopping campaigns, motion reels, and bold identities that make people pause, trust your brand, and actually reach out to work with you.
        </motion.p>
      </div>
    </div>
  );
}
