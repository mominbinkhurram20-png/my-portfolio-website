'use client';

import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronLeft, ChevronRight, FolderOpen, Play, X } from 'lucide-react';
import type { PortfolioProject } from '@/lib/types';

interface GridItem {
  id: string;
  url: string;
  alt: string;
  isVideo: boolean;
  poster?: string | null;
}

interface InstagramGridGalleryProps {
  projects: PortfolioProject[];
  emptyTitle?: string;
  emptySubtitle?: string;
}

/**
 * Pure Instagram-style clean visual grid.
 * - ZERO captions, headings, tags, or descriptions on or below any image.
 * - Click any image to open a minimal full-size lightbox with arrow navigation.
 */
export function InstagramGridGallery({
  projects,
  emptyTitle = 'Still working on it',
  emptySubtitle = 'Fresh designs for this collection are coming soon.',
}: InstagramGridGalleryProps) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  // Flatten all media from every project inside this folder/sub-folder
  const items: GridItem[] = projects.flatMap((project) => {
    const media = project.media ?? [];
    if (media.length > 0) {
      return media.map((m) => ({
        id: m.id,
        url: m.url,
        alt: m.alt_text || project.cover_alt || project.title,
        isVideo: m.media_type === 'video',
        poster: m.thumbnail_url || project.cover_image_url,
      }));
    }
    if (project.cover_image_url) {
      return [
        {
          id: `cover-${project.id}`,
          url: project.cover_image_url,
          alt: project.cover_alt || project.title,
          isVideo: false,
          poster: null,
        },
      ];
    }
    return [];
  });

  // Keyboard navigation in lightbox
  useEffect(() => {
    if (activeIndex === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActiveIndex(null);
      if (e.key === 'ArrowRight') {
        setActiveIndex((prev) => (prev === null ? null : (prev + 1) % items.length));
      }
      if (e.key === 'ArrowLeft') {
        setActiveIndex((prev) =>
          prev === null ? null : (prev - 1 + items.length) % items.length
        );
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [activeIndex, items.length]);

  if (items.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-[#F5F4EF]/18 bg-[#121620]/40 px-6 py-16 text-center">
        <FolderOpen className="mx-auto h-7 w-7 text-[#9CA3AF]" />
        <p className="mt-3 font-display text-lg font-semibold text-[#F5F4EF]">
          {emptyTitle}
        </p>
        <p className="mt-1.5 text-sm text-[#9CA3AF]">{emptySubtitle}</p>
      </div>
    );
  }

  const activeItem = activeIndex !== null ? items[activeIndex] : null;

  return (
    <>
      {/* Pure Instagram-Style Tight Grid — zero titles, captions, or descriptions */}
      <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-3 sm:gap-2.5 md:grid-cols-4">
        {items.map((item, idx) => (
          <motion.button
            key={item.id}
            type="button"
            onClick={() => setActiveIndex(idx)}
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.3, delay: Math.min(idx * 0.025, 0.35) }}
            aria-label={item.alt}
            className="group relative aspect-square w-full cursor-pointer overflow-hidden rounded-lg bg-[#121620] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C6FF00] sm:rounded-xl"
          >
            {item.isVideo ? (
              <>
                {item.poster ? (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img
                    src={item.poster}
                    alt={item.alt}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                ) : (
                  <video
                    src={item.url}
                    muted
                    playsInline
                    className="h-full w-full object-cover"
                  />
                )}
                <span className="absolute right-2.5 top-2.5 flex h-7 w-7 items-center justify-center rounded-full bg-black/65 text-white backdrop-blur-sm">
                  <Play className="ml-0.5 h-3.5 w-3.5 fill-white" />
                </span>
              </>
            ) : (
              /* eslint-disable-next-line @next/next/no-img-element */
              <img
                src={item.url}
                alt={item.alt}
                loading="lazy"
                draggable={false}
                className="pointer-events-none h-full w-full select-none object-cover transition-transform duration-500 group-hover:scale-105"
              />
            )}
            {/* Transparent protective shield intercepts right-click & long-press */}
            <div
              data-protected-media="true"
              className="absolute inset-0 z-10 bg-black/0 transition-colors duration-300 group-hover:bg-black/18"
            />
          </motion.button>
        ))}
      </div>

      {/* Minimal Full-Size Lightbox Viewer */}
      <AnimatePresence>
        {activeItem && activeIndex !== null && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={() => setActiveIndex(null)}
            className="fixed inset-0 z-[200] flex items-center justify-center bg-black/92 p-4 backdrop-blur-xl sm:p-8"
          >
            {/* Close Button */}
            <button
              type="button"
              onClick={() => setActiveIndex(null)}
              aria-label="Close viewer"
              className="absolute right-4 top-4 z-30 flex h-10 w-10 items-center justify-center rounded-full border border-white/20 bg-black/70 text-white transition-colors hover:border-[#C6FF00] hover:text-[#C6FF00] sm:right-6 sm:top-6"
            >
              <X className="h-5 w-5" />
            </button>

            {/* Minimal Counter */}
            <span className="absolute left-4 top-5 z-30 rounded-full border border-white/15 bg-black/65 px-3 py-1 font-ui text-xs tracking-[0.16em] text-white/85 sm:left-6 sm:top-6">
              {activeIndex + 1} / {items.length}
            </span>

            {/* Prev Arrow */}
            {items.length > 1 && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setActiveIndex((activeIndex - 1 + items.length) % items.length);
                }}
                aria-label="Previous design"
                className="absolute left-3 top-1/2 z-30 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-white/20 bg-black/65 text-white transition-colors hover:border-[#C6FF00] hover:text-[#C6FF00] sm:left-6"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
            )}

            {/* Full-Resolution Asset */}
            <motion.div
              key={activeItem.id}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ duration: 0.22 }}
              onClick={(e) => e.stopPropagation()}
              className="relative flex max-h-[86vh] max-w-[90vw] items-center justify-center"
            >
              {activeItem.isVideo ? (
                <video
                  src={activeItem.url}
                  controls
                  autoPlay
                  playsInline
                  poster={activeItem.poster || undefined}
                  className="max-h-[86vh] max-w-full rounded-xl shadow-2xl"
                />
              ) : (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  src={activeItem.url}
                  alt={activeItem.alt}
                  draggable={false}
                  className="pointer-events-none max-h-[86vh] max-w-full select-none rounded-xl object-contain shadow-2xl"
                />
              )}
              {!activeItem.isVideo && (
                <div
                  data-protected-media="true"
                  className="absolute inset-0 z-10 rounded-xl"
                />
              )}
            </motion.div>

            {/* Next Arrow */}
            {items.length > 1 && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setActiveIndex((activeIndex + 1) % items.length);
                }}
                aria-label="Next design"
                className="absolute right-3 top-1/2 z-30 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-white/20 bg-black/65 text-white transition-colors hover:border-[#C6FF00] hover:text-[#C6FF00] sm:right-6"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
