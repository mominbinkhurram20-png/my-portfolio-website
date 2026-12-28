'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight, ChevronLeft, ChevronRight, Film, Play, X } from 'lucide-react';
import type { PortfolioProject } from '@/lib/types';
import { SmartMedia } from './MediaRenderer';
import { cn } from '@/lib/utils';

interface ReelItem {
  id: string;
  title: string;
  subtitle: string;
  coverUrl: string;
  videoUrl: string | null;
}

const DEFAULT_REEL_SLOTS: ReelItem[] = [
  {
    id: 'reel-1',
    title: 'Corporate Brand Intro',
    subtitle: 'Business Motion',
    coverUrl: '/demo/sub-corporate.jpg',
    videoUrl: null,
  },
  {
    id: 'reel-2',
    title: 'Luxury Property Reel',
    subtitle: 'Real Estate Motion',
    coverUrl: '/demo/sub-real-estate.jpg',
    videoUrl: null,
  },
  {
    id: 'reel-ig-1',
    title: 'Instagram Feature Reel 01',
    subtitle: 'Instagram Reel',
    coverUrl: '/demo/cat-motion-graphics.jpg',
    videoUrl: 'https://www.instagram.com/reel/DcL6bKeN_-3/',
  },
  {
    id: 'reel-concept-mp4',
    title: 'Concept Motion Reel',
    subtitle: 'Featured Edit',
    coverUrl: '/reels/concept-reel-01-cover.jpg',
    videoUrl: '/reels/concept-reel-01.mp4',
  },
  {
    id: 'reel-ig-2',
    title: 'Instagram Feature Reel 02',
    subtitle: 'Instagram Reel',
    coverUrl: '/demo/sub-digital-marketing.jpg',
    videoUrl: 'https://www.instagram.com/reel/Dge8lluxADr/',
  },
  {
    id: 'reel-6',
    title: 'Islamic Seasonal Visual',
    subtitle: 'Editorial Motion',
    coverUrl: '/demo/sub-islamic.jpg',
    videoUrl: null,
  },
  {
    id: 'reel-7',
    title: 'Fragrance Visual Concept',
    subtitle: 'Luxury Promo',
    coverUrl: '/demo/sub-beauty.jpg',
    videoUrl: null,
  },
];

interface MotionReelsShowcaseProps {
  projects?: PortfolioProject[];
}

/**
 * Buttery-smooth 60fps 7-reel coverflow showcase.
 * - Uses `isolate z-0` stacking context so reels NEVER pass over the sticky header.
 * - Uses GPU-composited `transform` & `opacity` ONLY (no heavy blur transitions -> zero lag!).
 * - Clears hover immediately on leave, scroll, or slide.
 */
export function MotionReelsShowcase({ projects = [] }: MotionReelsShowcaseProps) {
  const liveVideoReels: ReelItem[] = projects
    .filter(
      (p) =>
        p.category?.slug === 'motion-graphics-video-editing' ||
        p.media?.some((m) => m.media_type === 'video')
    )
    .map((p) => {
      const vid = p.media?.find((m) => m.media_type === 'video');
      return {
        id: p.id,
        title: p.title,
        subtitle: p.subcategory?.name || p.client_name || 'Motion Reel',
        coverUrl: p.cover_image_url || '/demo/cat-motion-graphics.jpg',
        videoUrl: vid?.url || null,
      };
    });

  const reels: ReelItem[] =
    liveVideoReels.length >= 7
      ? liveVideoReels.slice(0, 7)
      : [...liveVideoReels, ...DEFAULT_REEL_SLOTS.slice(liveVideoReels.length, 7)];

  const total = reels.length;
  const [activeIndex, setActiveIndex] = useState(3);
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [playingReel, setPlayingReel] = useState<ReelItem | null>(null);

  // Immediately clear hover when scrolling so hovered cards NEVER stick while moving past the header
  useEffect(() => {
    const clearHover = () => setHoveredId(null);
    window.addEventListener('scroll', clearHover, { passive: true });
    return () => window.removeEventListener('scroll', clearHover);
  }, []);

  const selectIndex = (nextIdx: number) => {
    setHoveredId(null);
    setActiveIndex(((nextIdx % total) + total) % total);
  };

  const prev = () => selectIndex(activeIndex - 1);
  const next = () => selectIndex(activeIndex + 1);

  const getSignedOffset = (idx: number) => {
    let diff = idx - activeIndex;
    const half = Math.floor(total / 2);
    if (diff > half) diff -= total;
    if (diff < -half) diff += total;
    return diff;
  };

  const getGeometry = (offset: number, compact = false) => {
    const abs = Math.abs(offset);
    const sign = Math.sign(offset);
    if (abs === 0) return { x: 0, scale: 1, opacity: 1, z: 4 };
    if (abs === 1) return { x: sign * (compact ? 118 : 200), scale: compact ? 0.8 : 0.85, opacity: 0.85, z: 3 };
    if (abs === 2) return { x: sign * (compact ? 210 : 365), scale: 0.72, opacity: compact ? 0 : 0.62, z: 2 };
    return { x: sign * 505, scale: 0.58, opacity: compact ? 0 : 0.4, z: 1 };
  };

  const [isMobile, setIsMobile] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia('(max-width: 639px)');
    const sync = () => setIsMobile(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  return (
    <div className="isolate relative z-0 w-full">
      {/* Header Controls */}
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="inline-flex items-center gap-2 font-ui text-xs uppercase tracking-[0.22em] text-[#C6FF00]">
            <Film className="h-3.5 w-3.5" />
            Motion &amp; Reels
          </p>
          <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-[#F5F4EF] sm:text-4xl md:text-5xl">
            Reels built to steal{' '}
            <span style={{ color: 'var(--accent-text)' }}>Attention</span>.
          </h2>
          <p className="mt-2 max-w-xl text-sm text-[#9CA3AF]">
            Fast cuts, sharp pacing, and visual hooks engineered to stop thumbs from scrolling past.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={prev}
            className="flex h-11 w-11 items-center justify-center rounded-full border border-[#F5F4EF]/15 bg-[#121620] text-[#F5F4EF] transition-colors hover:border-[#C6FF00] hover:text-[#C6FF00]"
            aria-label="Previous reel"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
          <button
            type="button"
            onClick={next}
            className="flex h-11 w-11 items-center justify-center rounded-full border border-[#F5F4EF]/15 bg-[#121620] text-[#F5F4EF] transition-colors hover:border-[#C6FF00] hover:text-[#C6FF00]"
            aria-label="Next reel"
          >
            <ChevronRight className="h-5 w-5" />
          </button>
        </div>
      </div>

      {/* Isolated 60fps Coverflow Stage — strictly trapped below header z-[100] */}
      <div
        className="isolate relative z-0 mx-auto flex h-[395px] w-full items-center justify-center overflow-hidden sm:h-[520px] lg:h-[570px]"
        onPointerLeave={() => setHoveredId(null)}
      >
        {reels.map((reel, idx) => {
          const offset = getSignedOffset(idx);
          const abs = Math.abs(offset);
          const base = getGeometry(offset, isMobile);
          const isCenter = offset === 0;
          const isHovered = hoveredId === reel.id;
          const someoneElseHovered = hoveredId !== null && !isHovered;

          // Pure GPU-composited scale + opacity (no slow CSS filter blur -> zero lag!)
          const targetScale = isHovered ? Math.min(1.06, base.scale + 0.08) : base.scale;
          const targetOpacity = isHovered
            ? 1
            : someoneElseHovered
              ? Math.min(0.32, base.opacity)
              : base.opacity;
          const targetZ = isHovered ? 10 : base.z;

          const responsiveVis =
            abs === 3
              ? 'hidden xl:block'
              : abs === 2
                ? 'hidden md:block'
                : 'block';

          return (
            <motion.button
              key={reel.id}
              type="button"
              onPointerEnter={() => setHoveredId(reel.id)}
              onPointerLeave={() => setHoveredId((cur) => (cur === reel.id ? null : cur))}
              onClick={() => {
                if (isCenter) {
                  setHoveredId(null);
                  setPlayingReel(reel);
                } else {
                  selectIndex(idx);
                }
              }}
              initial={false}
              animate={{
                x: base.x,
                scale: targetScale,
                opacity: targetOpacity,
              }}
              transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
              style={{
                zIndex: targetZ,
                willChange: 'transform, opacity',
              }}
              className={cn(
                'group absolute aspect-[9/16] w-[195px] overflow-hidden rounded-2xl border bg-[#121620] text-left shadow-[0_24px_60px_rgba(0,0,0,0.72)] transition-colors duration-200 sm:w-[255px] lg:w-[280px]',
                responsiveVis,
                isHovered || (isCenter && hoveredId === null)
                  ? 'border-[#C6FF00] shadow-[0_0_40px_var(--accent-glow),0_26px_70px_rgba(0,0,0,0.85)]'
                  : 'border-[#F5F4EF]/14'
              )}
              aria-label={isCenter ? `Play ${reel.title}` : `Focus ${reel.title}`}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={reel.coverUrl}
                alt={reel.title}
                className="h-full w-full object-cover"
                draggable={false}
              />

              {/* 3–5s Muted Opening Hover Preview for Direct Video Reels */}
              {isHovered &&
                reel.videoUrl &&
                /\.(mp4|webm|mov)(\?.*)?$/i.test(reel.videoUrl) && (
                  <video
                    src={reel.videoUrl}
                    muted
                    autoPlay
                    playsInline
                    preload="metadata"
                    onTimeUpdate={(e) => {
                      if (e.currentTarget.currentTime >= 4.5) {
                        e.currentTarget.currentTime = 0;
                      }
                    }}
                    className="pointer-events-none absolute inset-0 h-full w-full object-cover"
                  />
                )}

              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#090B10]/92 via-[#090B10]/15 to-[#090B10]/25" />

              {/* Soft dim overlay when sibling reel is focused (GPU-cheap replacement for heavy blur!) */}
              <div
                className={cn(
                  'pointer-events-none absolute inset-0 bg-[#090B10]/55 transition-opacity duration-200',
                  someoneElseHovered ? 'opacity-100' : 'opacity-0'
                )}
              />

              {/* Top Reel Index */}
              <div className="absolute left-3.5 right-3.5 top-3.5 flex items-center justify-between">
                <span className="rounded-full bg-[#090B10]/75 px-2.5 py-0.5 font-editorial text-sm tracking-widest text-[#C6FF00] backdrop-blur-md">
                  {String(idx + 1).padStart(2, '0')}
                </span>
                {(isCenter || isHovered) && (
                  <span className="rounded-full bg-[#C6FF00] px-2.5 py-0.5 font-ui text-[10px] font-bold uppercase tracking-[0.14em] text-[#090B10]">
                    {isCenter ? 'Active' : 'Watch'}
                  </span>
                )}
              </div>

              {/* Play Orb */}
              <div
                className={cn(
                  'absolute inset-0 flex items-center justify-center transition-opacity duration-200',
                  isCenter || isHovered ? 'opacity-100' : 'opacity-0'
                )}
              >
                <span className="flex h-14 w-14 items-center justify-center rounded-full border border-[#C6FF00] bg-[#090B10]/75 text-[#C6FF00] backdrop-blur-md transition-transform duration-200 group-hover:scale-110">
                  <Play className="ml-0.5 h-6 w-6 fill-[#C6FF00]" />
                </span>
              </div>

              {/* Bottom Caption */}
              <div className="absolute inset-x-0 bottom-0 p-4">
                <p className="truncate font-ui text-[10px] uppercase tracking-[0.16em] text-[#C6FF00]">
                  {reel.subtitle}
                </p>
                <p className="mt-0.5 truncate font-display text-sm font-bold text-[#F5F4EF] sm:text-base">
                  {reel.title}
                </p>
              </div>
            </motion.button>
          );
        })}
      </div>

      {/* Dot Indicators */}
      <div className="mt-4 flex items-center justify-center gap-2">
        {reels.map((r, i) => (
          <button
            key={r.id}
            type="button"
            onClick={() => selectIndex(i)}
            className={cn(
              'h-1.5 rounded-full transition-all duration-300',
              i === activeIndex
                ? 'w-8 bg-[#C6FF00] shadow-[0_0_12px_var(--accent-glow)]'
                : 'w-2 bg-[#F5F4EF]/20 hover:bg-[#F5F4EF]/45'
            )}
            aria-label={`Select reel ${i + 1}`}
          />
        ))}
      </div>

      {/* Browse More Reels CTA */}
      <div className="mt-8 flex justify-center">
        <Link
          href="/reels"
          className="inline-flex items-center gap-2 rounded-full bg-[#C6FF00] px-7 py-3.5 font-ui text-xs font-bold uppercase tracking-[0.14em] text-[#090B10] shadow-[0_0_24px_var(--accent-glow)] transition-all hover:-translate-y-0.5"
        >
          Browse More Reels
          <ArrowUpRight className="h-4 w-4" />
        </Link>
      </div>

      {/* Reel Playback Modal */}
      <AnimatePresence>
        {playingReel && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[200] flex items-center justify-center bg-black/90 p-4 backdrop-blur-xl"
            onClick={() => setPlayingReel(null)}
          >
            <motion.div
              initial={{ scale: 0.92, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.92, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-sm overflow-hidden rounded-2xl border border-[#C6FF00] bg-[#121620]"
            >
              <button
                type="button"
                onClick={() => setPlayingReel(null)}
                className="absolute right-3 top-3 z-20 flex h-9 w-9 items-center justify-center rounded-full border border-white/20 bg-[#090B10]/85 text-white hover:border-[#C6FF00] hover:text-[#C6FF00]"
                aria-label="Close reel preview"
              >
                <X className="h-4 w-4" />
              </button>

              {playingReel.videoUrl ? (
                <div>
                  <SmartMedia
                    src={playingReel.videoUrl}
                    alt={playingReel.title}
                    type="video"
                    autoPlay
                    poster={playingReel.coverUrl}
                    className="aspect-[9/16] w-full"
                  />
                  {playingReel.videoUrl.includes('instagram.com') && (
                    <a
                      href={playingReel.videoUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-center gap-1.5 border-t border-white/10 bg-[#090B10] py-3 font-ui text-xs font-semibold uppercase tracking-[0.14em] text-[#C6FF00] hover:underline"
                    >
                      Open on Instagram
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </a>
                  )}
                </div>
              ) : (
                <div className="relative aspect-[9/16] w-full">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={playingReel.coverUrl}
                    alt={playingReel.title}
                    className="h-full w-full object-cover"
                  />
                  <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#090B10]/70 p-6 text-center backdrop-blur-sm">
                    <Film className="h-8 w-8 text-[#C6FF00]" />
                    <p className="mt-3 font-display text-lg font-bold text-[#F5F4EF]">
                      {playingReel.title}
                    </p>
                    <p className="mt-2 text-xs leading-relaxed text-[#9CA3AF]">
                      Still working on it — full reel preview dropping soon.
                    </p>
                  </div>
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
