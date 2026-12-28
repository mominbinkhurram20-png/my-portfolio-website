'use client';

import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Pause, RotateCcw } from 'lucide-react';

interface StopScrollTextProps {
  fullName: string;
  experienceYears: string;
}

/**
 * Full Signature Hero Choreography (keeps ALL previous features intact!):
 *  1. `laptop`   (~1.9s after Preloader lifts): Sleek laptop screen displays
 *                "VISUALS THAT STOP THE SCROLL" with metallic base + webcam dot.
 *  2. `morphing` (~0.75s): Base fades away; the laptop screen physically compresses
 *                RIGHT → LEFT and morphs smoothly into the large mobile phone frame!
 *  3. `settled`  (permanent):
 *                - LEFT:  Large mobile phone continuously loops its fast feed scroll
 *                         and slams dead-center to "⏸ PAUSED" on the hero post.
 *                - RIGHT: Bold Typewriter types out "Hi, I'm Momin bin Khurram",
 *                         then role & experience, then fades in the pitch paragraph.
 *                - Includes a subtle "Replay" icon pill to re-watch the morph anytime.
 */
type Stage = 'laptop' | 'morphing' | 'settled';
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

const PRELOADER_MS = 1150; // Synced with faster Preloader curtain lift (1120ms)
const LAPTOP_HOLD_MS = 1200;
const MORPH_MS = 620;

export function StopScrollText({ fullName, experienceYears }: StopScrollTextProps) {
  const [stage, setStage] = useState<Stage>('laptop');
  const [runId, setRunId] = useState(0);
  const [isCompact, setIsCompact] = useState(false);

  // Mobile feed scroll/pause state
  const [feedPhase, setFeedPhase] = useState<FeedPhase>('scrolling');
  const [cycleKey, setCycleKey] = useState(0);

  // Typewriter state
  const prefixText = "Hi, I'm ";
  const fullGreeting = `${prefixText}${fullName}`;
  const subtitleText = `Graphic Designer & Visual Creative · ${experienceYears} Experience`;
  const [greetingCount, setGreetingCount] = useState(0);
  const [subtitleCount, setSubtitleCount] = useState(0);
  const [showParagraph, setShowParagraph] = useState(false);

  useEffect(() => {
    const check = () => setIsCompact(window.innerWidth < 640);
    check();
    window.addEventListener('resize', check);
    return () => window.removeEventListener('resize', check);
  }, []);

  // Main choreography: laptop → right-to-left morph → settled
  useEffect(() => {
    let cancelled = false;
    const waitMs = runId === 0 ? PRELOADER_MS : 120;

    setStage('laptop');
    setFeedPhase('scrolling');
    setGreetingCount(0);
    setSubtitleCount(0);
    setShowParagraph(false);

    const t1 = setTimeout(() => {
      if (cancelled) return;
      setStage('morphing');
    }, waitMs + LAPTOP_HOLD_MS);

    const t2 = setTimeout(() => {
      if (cancelled) return;
      setStage('settled');
      setCycleKey((k) => k + 1);
    }, waitMs + LAPTOP_HOLD_MS + MORPH_MS);

    return () => {
      cancelled = true;
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, [runId]);

  // Continuous mobile feed loop (runs once settled)
  useEffect(() => {
    if (stage !== 'settled') return;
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

    setFeedPhase('scrolling');
    run('scrolling');
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [stage, runId]);

  // Typewriter sequence (starts right as the phone finishes morphing!)
  useEffect(() => {
    if (stage !== 'settled') return;
    let cancelled = false;
    let greetingInterval: ReturnType<typeof setInterval> | undefined;
    let subtitleInterval: ReturnType<typeof setInterval> | undefined;

    let g = 0;
    greetingInterval = setInterval(() => {
      if (cancelled) return;
      g += 1;
      setGreetingCount(g);
      if (g >= fullGreeting.length) {
        clearInterval(greetingInterval);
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
          }, 14);
        }, 90);
      }
    }, 30);

    return () => {
      cancelled = true;
      if (greetingInterval) clearInterval(greetingInterval);
      if (subtitleInterval) clearInterval(subtitleInterval);
    };
  }, [stage, fullGreeting, subtitleText, runId]);

  const isLaptop = stage === 'laptop';
  const isSettled = stage === 'settled';
  const isPaused = feedPhase === 'paused';

  const typedPrefix = fullGreeting.slice(0, Math.min(greetingCount, prefixText.length));
  const typedName =
    greetingCount > prefixText.length
      ? fullGreeting.slice(prefixText.length, greetingCount)
      : '';
  const greetingDone = greetingCount >= fullGreeting.length;
  const typedSubtitle = subtitleText.slice(0, subtitleCount);

  // Morph dimensions: Wide Laptop Screen -> Right-to-Left into Tall Mobile Phone
  const deviceWidth = isLaptop ? (isCompact ? 320 : 520) : isCompact ? 178 : 184;
  const deviceHeight = isLaptop ? (isCompact ? 196 : 272) : isCompact ? 304 : 314;
  const deviceRadius = isLaptop ? 16 : 30;
  const deviceBorderWidth = isLaptop ? 4 : 3.5;

  return (
    <div className="mt-7 min-h-[348px] w-full sm:min-h-[350px]">
      <div className="relative flex flex-col items-center gap-7 sm:flex-row sm:items-center sm:gap-8 lg:gap-10">
        {/* LEFT-ANCHORED MORPHING DEVICE: Laptop Screen -> Right-to-Left -> Mobile Phone */}
        <div className="relative flex shrink-0 flex-col items-center sm:items-start">
          <div className="relative">
            {/* Morphing Bezel Frame */}
            <motion.div
              animate={{
                width: deviceWidth,
                height: deviceHeight,
                borderRadius: deviceRadius,
                borderWidth: deviceBorderWidth,
              }}
              transition={{ duration: 0.72, ease: [0.22, 1, 0.36, 1] }}
              style={{
                borderStyle: 'solid',
                borderColor:
                  isSettled && isPaused ? 'var(--accent)' : 'var(--border-subtle)',
                boxShadow:
                  isSettled && isPaused
                    ? '0 28px 65px rgba(0,0,0,0.48), 0 0 42px var(--accent-glow)'
                    : isLaptop
                      ? '0 30px 70px rgba(0,0,0,0.5), 0 0 36px var(--accent-soft)'
                      : '0 22px 50px rgba(0,0,0,0.36)',
                transformOrigin: 'left center',
              }}
              className="relative max-w-full overflow-hidden bg-[#090B10] transition-[border-color,box-shadow] duration-300"
              aria-label="Laptop morphing right-to-left into mobile phone feed demo"
            >
              {/* Side hardware buttons (appear only when morphed into phone) */}
              <motion.div
                animate={{ opacity: isLaptop ? 0 : 1 }}
                transition={{ duration: 0.3 }}
                className="pointer-events-none absolute -left-[4px] top-16 h-6 w-[2px] rounded-full bg-white/15"
              />
              <motion.div
                animate={{ opacity: isLaptop ? 0 : 1 }}
                transition={{ duration: 0.3 }}
                className="pointer-events-none absolute -left-[4px] top-24 h-9 w-[2px] rounded-full bg-white/15"
              />

              {/* Top Webcam Dot (laptop) morphs smoothly into Dynamic Island (phone)! */}
              <motion.div
                animate={{
                  width: isLaptop ? 8 : 56,
                  height: isLaptop ? 8 : 14,
                  top: isLaptop ? 10 : 8,
                }}
                transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
                className="absolute left-1/2 z-30 -translate-x-1/2 rounded-full bg-black/95 ring-1 ring-white/15"
              />

              {/* SCREEN CONTENT: Laptop Headline <-> Mobile Scrolling Feed */}
              <AnimatePresence mode="wait">
                {stage === 'laptop' ? (
                  <motion.div
                    key="laptop-screen"
                    initial={{ opacity: 0, scale: 0.96 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, x: -34, scale: 0.88 }}
                    transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
                    className="relative flex h-full w-full flex-col items-center justify-center overflow-hidden px-5 text-center sm:px-8"
                  >
                    {/* Subtle glowing grid behind laptop headline */}
                    <div
                      className="pointer-events-none absolute inset-0 opacity-30"
                      style={{
                        backgroundImage:
                          'linear-gradient(to right, rgba(255,255,255,0.06) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.06) 1px, transparent 1px)',
                        backgroundSize: '28px 28px',
                      }}
                    />
                    <div
                      className="pointer-events-none absolute h-40 w-40 rounded-full blur-[70px]"
                      style={{ background: 'var(--accent-glow)' }}
                    />

                    {/* Subtle macOS/Studio top dots inside laptop viewport */}
                    <div className="absolute left-4 top-3.5 flex items-center gap-1.5">
                      <span className="h-2 w-2 rounded-full bg-white/25" />
                      <span className="h-2 w-2 rounded-full bg-white/20" />
                      <span className="h-2 w-2 rounded-full bg-white/15" />
                    </div>

                    <p className="relative z-10 font-ui text-[9px] font-bold uppercase tracking-[0.28em] text-white/55 sm:text-[10px]">
                      Creative Direction
                    </p>
                    <p className="relative z-10 mt-2 font-display text-[1.45rem] font-extrabold uppercase leading-[0.98] tracking-[-0.03em] text-[#F5F4EF] sm:text-[2.6rem]">
                      Visuals that{' '}
                      <span
                        style={{
                          color: 'var(--accent)',
                          textShadow: '0 0 28px var(--accent-glow)',
                        }}
                      >
                        stop
                      </span>
                      <br />
                      the scroll
                    </p>
                  </motion.div>
                ) : (
                  <motion.div
                    key={`phone-screen-${cycleKey}`}
                    initial={{ opacity: 0, x: 24 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.36, ease: [0.22, 1, 0.36, 1] }}
                    className="relative h-full w-full overflow-hidden"
                  >
                    {/* Scrolling & Paused Feed Stream (exact center math!) */}
                    <motion.div
                      initial={{ y: 0 }}
                      animate={
                        stage === 'morphing'
                          ? { y: -48 }
                          : isPaused
                            ? { y: -200 }
                            : { y: [0, -216, -200] }
                      }
                      transition={
                        stage === 'morphing'
                          ? { duration: 0.5, ease: 'easeOut' }
                          : isPaused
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

                      {/* HERO POST — DEAD-CENTER WHEN PAUSED */}
                      <motion.div
                        animate={
                          isSettled && isPaused ? { scale: [1, 1.035, 1] } : { scale: 1 }
                        }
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
                          {isSettled && isPaused ? 'Paused' : 'Stopping...'}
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

                    {/* Top & Bottom Screen Vignettes (inline dark gradients so Light Mode never smudges!) */}
                    <div
                      style={{ background: 'linear-gradient(to bottom, #090B10 0%, transparent 100%)' }}
                      className="pointer-events-none absolute inset-x-0 top-0 h-7"
                    />
                    <div
                      style={{ background: 'linear-gradient(to top, #090B10 0%, transparent 100%)' }}
                      className="pointer-events-none absolute inset-x-0 bottom-0 h-7"
                    />

                    {/* Phone Home Indicator Bar */}
                    <div className="absolute bottom-2 left-1/2 z-30 h-1 w-12 -translate-x-1/2 rounded-full bg-white/45" />
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>

            {/* Sleek Metallic Laptop Base (collapses smoothly right-to-left when morphing!) */}
            <AnimatePresence>
              {isLaptop && (
                <motion.div
                  key="laptop-base"
                  initial={{ opacity: 0, scaleX: 0.9 }}
                  animate={{ opacity: 1, scaleX: 1 }}
                  exit={{ opacity: 0, scaleX: 0.15, y: -12 }}
                  transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
                  style={{ transformOrigin: 'left top' }}
                  className="relative -ml-3 mt-0.5 flex h-3.5 w-[calc(100%+24px)] items-start justify-center rounded-b-xl border border-white/15 bg-gradient-to-b from-[#2B303C] to-[#13161E] shadow-[0_18px_36px_rgba(0,0,0,0.48)] sm:-ml-4 sm:w-[calc(100%+32px)]"
                >
                  <div className="h-1.5 w-16 rounded-b-md bg-white/20" />
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Subtle Replay Morph Control (only shown after intro settles) */}
          <motion.button
            type="button"
            onClick={() => setRunId((r) => r + 1)}
            initial={{ opacity: 0 }}
            animate={{ opacity: isSettled ? 0.72 : 0 }}
            whileHover={{ opacity: 1 }}
            transition={{ duration: 0.3 }}
            style={{ color: 'var(--text-secondary)' }}
            className={`mt-2.5 inline-flex items-center gap-1.5 font-ui text-[10px] uppercase tracking-[0.16em] transition-colors hover:text-[var(--accent-text)] ${
              isSettled ? 'pointer-events-auto' : 'pointer-events-none'
            }`}
          >
            <RotateCcw className="h-3 w-3" />
            Replay Intro
          </motion.button>
        </div>

        {/* RIGHT: Bold Typewriter Intro & Pitch (overlays zero space while laptop is wide!) */}
        <motion.div
          animate={{
            opacity: isSettled ? 1 : 0,
            x: isSettled ? 0 : 24,
          }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className={`max-w-md space-y-3.5 ${
            isSettled
              ? 'pointer-events-auto relative sm:flex-1'
              : 'pointer-events-none hidden select-none sm:absolute sm:left-[216px] sm:right-0 sm:top-1/2 sm:block sm:-translate-y-1/2'
          }`}
          aria-hidden={!isSettled}
        >
          {/* Live Status Pill */}
          <div>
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
          </div>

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
                {isSettled && !greetingDone && (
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
              {isSettled && greetingDone && (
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
        </motion.div>
      </div>
    </div>
  );
}
