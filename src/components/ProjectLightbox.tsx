'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Film,
  Images,
  X,
} from 'lucide-react';
import type { PortfolioProject } from '@/lib/types';
import { SmartMedia } from './MediaRenderer';
import { cn } from '@/lib/utils';

interface ProjectLightboxProps {
  project: PortfolioProject | null;
  onClose: () => void;
}

export function ProjectLightbox({ project, onClose }: ProjectLightboxProps) {
  const [activeIndex, setActiveIndex] = useState(0);

  const items =
    project?.media && project.media.length > 0
      ? project.media
      : project?.cover_image_url
        ? [
            {
              id: 'cover',
              project_id: project.id,
              media_type: 'image' as const,
              url: project.cover_image_url,
              thumbnail_url: project.cover_image_url,
              alt_text: project.cover_alt || project.title,
              caption: project.short_description,
              is_external_embed: false,
              sort_order: 0,
            },
          ]
        : [];

  const goPrev = useCallback(() => {
    setActiveIndex((prev) => (prev - 1 + items.length) % Math.max(items.length, 1));
  }, [items.length]);

  const goNext = useCallback(() => {
    setActiveIndex((prev) => (prev + 1) % Math.max(items.length, 1));
  }, [items.length]);

  useEffect(() => {
    setActiveIndex(0);
  }, [project?.id]);

  useEffect(() => {
    if (!project) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowLeft' && items.length > 1) goPrev();
      if (e.key === 'ArrowRight' && items.length > 1) goNext();
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [project, items.length, goPrev, goNext, onClose]);

  const currentMedia = items[activeIndex];

  return (
    <AnimatePresence>
      {project && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#090B0E]/92 p-4 backdrop-blur-xl md:p-8"
          onClick={onClose}
          role="dialog"
          aria-modal="true"
          aria-label={project.title}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="relative grid max-h-[92vh] w-full max-w-6xl overflow-hidden rounded-lg border border-[#F5F4EF]/12 bg-[#090B10] lg:grid-cols-12"
          >
            {/* Close Button */}
            <button
              type="button"
              onClick={onClose}
              className="absolute right-4 top-4 z-20 flex h-10 w-10 items-center justify-center rounded-full border border-[#F5F4EF]/15 bg-[#090B10]/90 text-[#F5F4EF] backdrop-blur-md transition-colors hover:border-[#C6FF00] hover:text-[#C6FF00]"
              aria-label="Close project preview"
            >
              <X className="h-4 w-4" />
            </button>

            {/* Media Stage */}
            <div className="relative flex flex-col justify-between bg-[#0D0F13] lg:col-span-8">
              <div className="relative flex min-h-[280px] flex-1 items-center justify-center overflow-hidden sm:min-h-[420px]">
                {currentMedia ? (
                  <SmartMedia
                    src={currentMedia.url}
                    alt={currentMedia.alt_text || project.title}
                    type={currentMedia.media_type}
                    poster={currentMedia.thumbnail_url || project.cover_image_url}
                    className={
                      currentMedia.media_type === 'image'
                        ? 'max-h-[65vh] w-full object-contain'
                        : 'aspect-video w-full'
                    }
                  />
                ) : (
                  <div className="text-xs uppercase tracking-[0.2em] text-[#A3A7B0]">
                    No media attached
                  </div>
                )}

                {items.length > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={goPrev}
                      className="absolute left-4 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-[#F5F4EF]/15 bg-[#090B10]/80 text-[#F5F4EF] backdrop-blur-md transition-colors hover:border-[#C6FF00] hover:text-[#C6FF00]"
                      aria-label="Previous media"
                    >
                      <ChevronLeft className="h-5 w-5" />
                    </button>
                    <button
                      type="button"
                      onClick={goNext}
                      className="absolute right-4 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-[#F5F4EF]/15 bg-[#090B10]/80 text-[#F5F4EF] backdrop-blur-md transition-colors hover:border-[#C6FF00] hover:text-[#C6FF00]"
                      aria-label="Next media"
                    >
                      <ChevronRight className="h-5 w-5" />
                    </button>
                  </>
                )}
              </div>

              {/* Thumbnails / Counter */}
              <div className="flex items-center justify-between gap-4 border-t border-[#F5F4EF]/10 bg-[#14171D] px-5 py-3">
                <div className="flex items-center gap-2 overflow-x-auto">
                  {items.map((item, idx) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setActiveIndex(idx)}
                      className={cn(
                        'relative h-12 w-16 shrink-0 overflow-hidden rounded-sm border transition-all',
                        idx === activeIndex
                          ? 'border-[#C6FF00] opacity-100'
                          : 'border-white/10 opacity-55 hover:opacity-90'
                      )}
                      aria-label={`View item ${idx + 1}`}
                    >
                      {item.media_type === 'video' ? (
                        <div className="flex h-full w-full items-center justify-center bg-[#121620] text-[#C6FF00]">
                          <Film className="h-4 w-4" />
                        </div>
                      ) : (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={item.thumbnail_url || item.url}
                          alt={item.alt_text || ''}
                          className="h-full w-full object-cover"
                        />
                      )}
                    </button>
                  ))}
                </div>
                <div className="flex shrink-0 items-center gap-1.5 text-xs text-[#A3A7B0]">
                  <Images className="h-3.5 w-3.5 text-[#C6FF00]" />
                  <span>
                    {items.length > 0 ? activeIndex + 1 : 0} / {items.length}
                  </span>
                </div>
              </div>
            </div>

            {/* Project Info Drawer */}
            <div className="flex max-h-[42vh] flex-col justify-between overflow-y-auto border-t border-[#F5F4EF]/10 p-6 md:p-8 lg:col-span-4 lg:max-h-[92vh] lg:border-l lg:border-t-0">
              <div>
                <div className="flex flex-wrap items-center gap-2 text-[11px] uppercase tracking-[0.2em] text-[#C6FF00]">
                  <span>{project.category?.name || 'Portfolio'}</span>
                  {project.subcategory && (
                    <>
                      <span className="text-[#A3A7B0]">/</span>
                      <span className="text-[#A3A7B0]">{project.subcategory.name}</span>
                    </>
                  )}
                </div>

                <h2 className="mt-3 pr-8 font-display text-2xl font-semibold leading-tight text-[#F5F4EF] md:text-3xl">
                  {project.title}
                </h2>

                {currentMedia?.caption && (
                  <p className="mt-3 rounded-sm border-l-2 border-[#C6FF00] bg-[#121620] px-3 py-2 text-xs text-[#A3A7B0]">
                    {currentMedia.caption}
                  </p>
                )}

                <p className="mt-5 whitespace-pre-line text-sm leading-relaxed text-[#A3A7B0]">
                  {project.description || project.short_description}
                </p>

                <dl className="mt-6 space-y-3 border-t border-[#F5F4EF]/10 pt-5 text-xs">
                  {project.client_name && (
                    <div className="flex items-center justify-between gap-4">
                      <dt className="uppercase tracking-[0.16em] text-[#A3A7B0]">Client / Label</dt>
                      <dd className="font-medium text-[#F5F4EF]">{project.client_name}</dd>
                    </div>
                  )}
                  {project.project_date && (
                    <div className="flex items-center justify-between gap-4">
                      <dt className="uppercase tracking-[0.16em] text-[#A3A7B0]">Date</dt>
                      <dd className="font-medium text-[#F5F4EF]">{project.project_date}</dd>
                    </div>
                  )}
                </dl>

                {project.tags && project.tags.length > 0 && (
                  <div className="mt-6 flex flex-wrap gap-2">
                    {project.tags.map((tag) => (
                      <span
                        key={tag}
                        className="rounded-full border border-[#F5F4EF]/12 bg-[#121620] px-3 py-1 text-[11px] text-[#A3A7B0]"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <div className="mt-8 flex flex-wrap items-center gap-3 border-t border-[#F5F4EF]/10 pt-5">
                <Link
                  href={`/projects/${project.slug}`}
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-[#C6FF00] px-5 py-2.5 font-display text-xs font-semibold uppercase tracking-[0.14em] text-[#090B10] transition-colors hover:bg-[#D4FF3D]"
                >
                  Open Case View
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
