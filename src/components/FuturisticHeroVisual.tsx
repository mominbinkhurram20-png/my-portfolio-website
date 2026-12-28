'use client';

import { useEffect, useState, type MouseEvent } from 'react';
import { motion } from 'framer-motion';
import { Film, Layers, Sparkles } from 'lucide-react';

interface DeckCard {
  id: string;
  index: string;
  badge: string;
  label: string;
  title: string;
  desc: string;
  img: string;
  accent: 'primary' | 'cyan';
  icon: typeof Layers;
}

const DECK_CARDS: DeckCard[] = [
  {
    id: 'social',
    index: '01',
    badge: 'Core Craft',
    label: 'Social Media',
    title: 'Social Media Design',
    desc: 'Scroll-stopping campaigns built for brands that want attention.',
    img: '/demo/cat-social-media.jpg',
    accent: 'primary',
    icon: Layers,
  },
  {
    id: 'brand',
    index: '02',
    badge: 'Identity',
    label: 'Brand Systems',
    title: 'Brand Identity',
    desc: 'Cohesive logos, palettes, and visual worlds people remember.',
    img: '/demo/cat-brand-identity.jpg',
    accent: 'primary',
    icon: Sparkles,
  },
  {
    id: 'motion',
    index: '03',
    badge: 'In Motion',
    label: 'Short-Form Video',
    title: 'Motion & Reels',
    desc: 'High-retention edits engineered to hook viewers in 1 second.',
    img: '/demo/cat-motion-graphics.jpg',
    accent: 'cyan',
    icon: Film,
  },
];

/**
 * Interactive 3D Spotlight Card Deck for the Hero section.
 * Cards dynamically vault to the front center with spring depth physics,
 * neon rim glow, diagonal sheen sweep, and hover 3D tilt.
 * Zero edge clipping — generous orbital clearance!
 */
export function FuturisticHeroVisual() {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [isCompact, setIsCompact] = useState(false);

  useEffect(() => {
    const check = () => setIsCompact(window.innerWidth < 640);
    check();
    window.addEventListener('resize', check);
    return () => window.removeEventListener('resize', check);
  }, []);

  // Auto-cycle spotlight every 3.4s unless user hovers/interacts
  useEffect(() => {
    if (paused) return;
    const id = setInterval(() => {
      setActive((prev) => (prev + 1) % DECK_CARDS.length);
    }, 3400);
    return () => clearInterval(id);
  }, [paused]);

  const onMove = (e: MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    setOffset({ x, y });
  };

  const onLeave = () => {
    setOffset({ x: 0, y: 0 });
    setPaused(false);
  };

  // Determine slot relative to active: 0 = Front Center, 1 = Right Back, 2 = Left Back
  const getSlot = (idx: number) => {
    const diff = (idx - active + DECK_CARDS.length) % DECK_CARDS.length;
    if (diff === 0) return 'center' as const;
    if (diff === 1) return 'right' as const;
    return 'left' as const;
  };

  const spreadX = isCompact ? 76 : 112;

  return (
    <div
      onMouseMove={onMove}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={onLeave}
      className="relative mx-auto flex h-[430px] w-full max-w-[600px] flex-col items-center justify-center overflow-visible p-4 sm:h-[505px] sm:p-6 lg:h-[530px]"
    >
      {/* Ambient Accent Halo */}
      <div
        className="pointer-events-none absolute h-[280px] w-[280px] rounded-full blur-[95px] sm:h-[360px] sm:w-[360px]"
        style={{ background: 'var(--accent-soft)' }}
      />

      {/* Slowly Spinning Outer Orbit Ring */}
      <div
        className="pointer-events-none absolute h-[300px] w-[300px] sm:h-[420px] sm:w-[420px] lg:h-[445px] lg:w-[445px]"
        style={{
          transform: `translate(${offset.x * -14}px, ${offset.y * -14}px)`,
          transition: 'transform 0.3s ease-out',
        }}
      >
        <div
          className="animate-spin-slow relative h-full w-full rounded-full border"
          style={{ borderColor: 'var(--accent-glow)' }}
        >
          <span
            className="absolute -top-1.5 left-1/2 h-3 w-3 -translate-x-1/2 rounded-full"
            style={{ background: 'var(--accent)', boxShadow: '0 0 14px var(--accent)' }}
          />
        </div>
      </div>

      {/* Counter-Spinning Inner Dashed Orbit Ring */}
      <div
        className="pointer-events-none absolute h-[235px] w-[235px] sm:h-[330px] sm:w-[330px]"
        style={{
          transform: `translate(${offset.x * 10}px, ${offset.y * 10}px)`,
          transition: 'transform 0.3s ease-out',
        }}
      >
        <div
          className="animate-spin-slow relative h-full w-full rounded-full border border-dashed"
          style={{
            borderColor: 'rgba(0,229,255,0.34)',
            animationDirection: 'reverse',
            animationDuration: '24s',
          }}
        >
          <span
            className="absolute -bottom-1 right-1/3 h-2.5 w-2.5 rounded-full"
            style={{ background: 'var(--accent-cyan)', boxShadow: '0 0 12px var(--accent-cyan)' }}
          />
        </div>
      </div>

      {/* 3D Spotlight Depth Deck Stage */}
      <div
        className="relative flex h-[325px] w-full items-center justify-center sm:h-[365px]"
        style={{ perspective: 1100 }}
      >
        {DECK_CARDS.map((card, idx) => {
          const slot = getSlot(idx);
          const isFront = slot === 'center';
          const Icon = card.icon;
          const isCyan = card.accent === 'cyan';

          const target = isFront
            ? {
                x: offset.x * 10,
                y: offset.y * 8,
                scale: 1,
                rotate: 0,
                rotateX: offset.y * -9,
                rotateY: offset.x * 11,
                opacity: 1,
                zIndex: 30,
              }
            : slot === 'left'
              ? {
                  x: -spreadX + offset.x * -14,
                  y: 26 + offset.y * -10,
                  scale: isCompact ? 0.72 : 0.78,
                  rotate: -11,
                  rotateX: 0,
                  rotateY: 16,
                  opacity: 0.72,
                  zIndex: 10,
                }
              : {
                  x: spreadX + offset.x * 14,
                  y: 26 + offset.y * 10,
                  scale: isCompact ? 0.72 : 0.78,
                  rotate: 11,
                  rotateX: 0,
                  rotateY: -16,
                  opacity: 0.72,
                  zIndex: 20,
                };

          return (
            <motion.button
              type="button"
              key={card.id}
              onClick={() => setActive(idx)}
              initial={false}
              animate={target}
              transition={{ type: 'spring', stiffness: 210, damping: 22, mass: 0.9 }}
              aria-label={`Spotlight ${card.title}`}
              style={{
                borderColor: isFront
                  ? isCyan
                    ? 'var(--accent-cyan)'
                    : 'var(--accent)'
                  : 'var(--border-subtle)',
                backgroundColor: 'var(--bg-secondary)',
                boxShadow: isFront
                  ? isCyan
                    ? '0 34px 80px rgba(0,0,0,0.45), 0 0 40px rgba(0,229,255,0.28)'
                    : '0 34px 80px rgba(0,0,0,0.45), 0 0 44px var(--accent-glow)'
                  : '0 22px 45px rgba(0,0,0,0.32)',
                zIndex: target.zIndex,
              }}
              className="group absolute w-[228px] cursor-pointer overflow-hidden rounded-2xl border-2 text-left sm:w-[272px]"
            >
              {/* Image with diagonal sheen sweep when active */}
              <div className="relative aspect-[4/3] w-full overflow-hidden">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={card.img}
                  alt={card.title}
                  className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                />

                {/* Animated sheen sweep on front card */}
                {isFront && (
                  <motion.div
                    key={`sheen-${active}`}
                    initial={{ x: '-120%', opacity: 0.6 }}
                    animate={{ x: '160%', opacity: 0 }}
                    transition={{ duration: 0.95, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
                    className="pointer-events-none absolute inset-0 skew-x-[-20deg] bg-gradient-to-r from-transparent via-white/35 to-transparent"
                  />
                )}

                {/* HUD Index Pill */}
                <span className="absolute left-3 top-3 rounded-full border border-white/20 bg-black/60 px-2.5 py-0.5 font-mono text-[10px] font-bold tracking-wider text-white backdrop-blur-md">
                  {card.index} / 03
                </span>

                {/* Active Badge */}
                <span
                  style={{
                    background: isCyan ? 'var(--accent-cyan)' : 'var(--accent)',
                    color: isCyan ? '#090B10' : 'var(--accent-ink)',
                  }}
                  className="absolute right-3 top-3 rounded-full px-2.5 py-0.5 font-ui text-[9px] font-bold uppercase tracking-[0.14em]"
                >
                  {card.badge}
                </span>
              </div>

              {/* Card Details */}
              <div className="p-4">
                <div
                  style={{
                    color: isCyan ? 'var(--accent-cyan-text)' : 'var(--accent-text)',
                  }}
                  className="flex items-center gap-1.5 font-ui text-[10px] font-semibold uppercase tracking-[0.18em]"
                >
                  <Icon className="h-3 w-3" />
                  {card.label}
                </div>
                <p
                  style={{ color: 'var(--text-primary)' }}
                  className="mt-1 font-display text-lg font-bold leading-tight"
                >
                  {card.title}
                </p>
                <p
                  style={{ color: 'var(--text-secondary)' }}
                  className="mt-1 text-xs leading-relaxed"
                >
                  {card.desc}
                </p>
              </div>
            </motion.button>
          );
        })}
      </div>

      {/* Interactive Deck Switcher Dots */}
      <div className="relative z-40 mt-4 flex items-center gap-2">
        {DECK_CARDS.map((card, idx) => {
          const isCurrent = idx === active;
          return (
            <button
              key={card.id}
              type="button"
              onClick={() => setActive(idx)}
              aria-label={`Show ${card.title}`}
              style={{
                background: isCurrent ? 'var(--accent)' : 'var(--border-subtle)',
                boxShadow: isCurrent ? '0 0 12px var(--accent-glow)' : 'none',
              }}
              className={`h-2 rounded-full transition-all duration-300 ${
                isCurrent ? 'w-8' : 'w-2 hover:opacity-80'
              }`}
            />
          );
        })}
      </div>
    </div>
  );
}
