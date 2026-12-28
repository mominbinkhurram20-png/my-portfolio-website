'use client';

import { motion } from 'framer-motion';

interface StopScrollTextProps {
  fullName: string;
  experienceYears: string;
}

/**
 * Clean, high-impact Hero Headline + Intro (no laptop/phone morph).
 * - Full bold "VISUALS THAT STOP THE SCROLL" visible immediately.
 * - "STOP" features a punchy kinetic wiggle + layered overlapping ghost echo
 *   that drifts and snaps crisply in rhythm (100% readable in Dark & Light Mode!).
 * - Keeps name, title, experience, and pitch cleanly right underneath.
 */
export function StopScrollText({ fullName, experienceYears }: StopScrollTextProps) {
  return (
    <div className="mt-7 space-y-6">
      {/* FULL BOLD KINETIC HEADLINE */}
      <h1
        style={{ color: 'var(--text-primary)' }}
        className="font-display text-[clamp(2.55rem,5.2vw,5.15rem)] font-extrabold uppercase leading-[0.96] tracking-[-0.04em]"
      >
        {/* Line 1: VISUALS THAT STOP */}
        <motion.span
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="inline-block"
        >
          Visuals
        </motion.span>{' '}
        <motion.span
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
          className="inline-block"
        >
          that
        </motion.span>{' '}

        {/* Kinetic Overlapping + Wiggling "STOP" */}
        <span className="relative inline-block">
          {/* Overlapping drifting echo layer behind STOP */}
          <motion.span
            aria-hidden="true"
            animate={{
              x: [0, 5, -4, 2, 0],
              y: [0, -3, 3, -1, 0],
              opacity: [0.18, 0.42, 0.28, 0.38, 0.18],
            }}
            transition={{
              duration: 3.2,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
            style={{
              WebkitTextStroke: '2px var(--accent)',
              color: 'transparent',
            }}
            className="pointer-events-none absolute inset-0 select-none"
          >
            stop
          </motion.span>

          {/* Primary solid foreground STOP with subtle crisp wiggle */}
          <motion.span
            animate={{
              rotate: [0, -2.5, 2.2, -1.2, 0],
              y: [0, -3, 1.5, -1, 0],
              scale: [1, 1.03, 0.99, 1.02, 1],
            }}
            transition={{
              duration: 3.2,
              repeat: Infinity,
              repeatDelay: 0.6,
              ease: [0.22, 1, 0.36, 1],
            }}
            whileHover={{ scale: 1.08, rotate: -3 }}
            style={{
              color: 'var(--accent-text)',
              textShadow: '0 0 28px var(--accent-glow)',
            }}
            className="relative inline-block origin-center cursor-default"
          >
            stop
          </motion.span>
        </span>

        <br />

        {/* Line 2: THE SCROLL with subtle overlapping drift */}
        <span className="relative inline-block">
          <motion.span
            aria-hidden="true"
            animate={{
              x: [0, -4, 4, 0],
              opacity: [0.12, 0.26, 0.14, 0.12],
            }}
            transition={{
              duration: 3.8,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
            style={{
              color: 'var(--accent-text)',
            }}
            className="pointer-events-none absolute inset-0 select-none"
          >
            the scroll
          </motion.span>
          <motion.span
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.16, ease: [0.22, 1, 0.36, 1] }}
            className="relative inline-block"
          >
            the scroll
          </motion.span>
        </span>
      </h1>

      {/* CLEAN NAME, ROLE & PITCH */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.55, delay: 0.24, ease: [0.22, 1, 0.36, 1] }}
        className="max-w-xl space-y-2"
      >
        <p
          style={{ color: 'var(--text-primary)' }}
          className="font-display text-lg font-semibold tracking-normal sm:text-xl"
        >
          Hi, I&apos;m{' '}
          <span
            style={{ color: 'var(--accent-text)' }}
            className="tracking-wide"
          >
            {fullName}
          </span>
        </p>
        <p
          style={{ color: 'var(--text-primary)' }}
          className="font-ui text-xs font-medium uppercase tracking-[0.18em] opacity-85"
        >
          Graphic Designer &amp; Visual Creative &nbsp;·&nbsp; {experienceYears} Experience
        </p>
        <p
          style={{ color: 'var(--text-secondary)' }}
          className="pt-1.5 text-sm leading-relaxed sm:text-base"
        >
          Your brand gets one second to earn attention online. I design scroll-stopping campaigns, motion reels, and bold identities that make people pause, trust your brand, and actually reach out to work with you.
        </p>
      </motion.div>
    </div>
  );
}
