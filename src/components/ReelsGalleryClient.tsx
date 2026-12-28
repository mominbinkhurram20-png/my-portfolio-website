'use client';

import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight, Film, Play, X } from 'lucide-react';
import type { PortfolioProject } from '@/lib/types';
import { SmartMedia } from './MediaRenderer';
import { cn } from '@/lib/utils';

interface ReelCardItem {
  id: string;
  title: string;
  category: string;
  coverUrl: string;
  videoUrl: string | null;
  description: string;
}

const DEFAULT_REELS: ReelCardItem[] = [
  {
    id: 'r-concept-mp4',
    title: 'Concept Motion Reel',
    category: 'Featured Reels',
    coverUrl: '/reels/concept-reel-01-cover.jpg',
    videoUrl: '/reels/concept-reel-01.mp4',
    description: 'Short-form concept motion reel edited by Momin bin Khurram with crisp visual pacing.',
  },
  {
    id: 'r-ig-1',
    title: 'Instagram Feature Reel 01',
    category: 'Instagram Reels',
    coverUrl: '/demo/cat-motion-graphics.jpg',
    videoUrl: 'https://www.instagram.com/reel/DcL6bKeN_-3/',
    description: 'Published Instagram Reel showcasing short-form visual storytelling and motion edits.',
  },
  {
    id: 'r-ig-2',
    title: 'Instagram Feature Reel 02',
    category: 'Instagram Reels',
    coverUrl: '/demo/sub-digital-marketing.jpg',
    videoUrl: 'https://www.instagram.com/reel/Dge8lluxADr/',
    description: 'Published Instagram Reel crafted to grab attention and stop viewers from scrolling.',
  },
  {
    id: 'r-2',
    title: 'Digital Campaign Ad Reel',
    category: 'Social Media Reels',
    coverUrl: '/demo/sub-digital-marketing.jpg',
    videoUrl: null,
    description: 'Scroll-stopping ad creative sequence designed for paid social campaigns.',
  },
  {
    id: 'r-3',
    title: 'Luxury Property Walkthrough',
    category: 'Real Estate',
    coverUrl: '/demo/sub-real-estate.jpg',
    videoUrl: null,
    description: 'Editorial property showcase reel with clean overlays and atmospheric pacing.',
  },
  {
    id: 'r-4',
    title: 'Skincare Product Launch',
    category: 'Beauty & Skincare',
    coverUrl: '/demo/sub-beauty.jpg',
    videoUrl: null,
    description: 'Minimal soft-luxury reel tailored for skincare product storytelling.',
  },
  {
    id: 'r-5',
    title: 'Islamic Geometric Intro',
    category: 'Islamic Designs',
    coverUrl: '/demo/sub-islamic.jpg',
    videoUrl: null,
    description: 'Serene geometric reveal animation for seasonal campaigns and reminders.',
  },
  {
    id: 'r-6',
    title: 'Corporate Brand Motion',
    category: 'Business & Corporate',
    coverUrl: '/demo/sub-corporate.jpg',
    videoUrl: null,
    description: 'Crisp executive motion edit aligned with structured brand guidelines.',
  },
  {
    id: 'r-7',
    title: 'Land Listing Aerial Edit',
    category: 'Land Listings',
    coverUrl: '/demo/sub-land-listings.jpg',
    videoUrl: null,
    description: 'Investment-focused parcel showcase edit prepared for property marketing.',
  },
  {
    id: 'r-8',
    title: 'Creative Identity Teaser',
    category: 'Motion Graphics',
    coverUrl: '/demo/cat-brand-identity.jpg',
    videoUrl: null,
    description: 'Logo animation and visual identity teaser reel.',
  },
];

export function ReelsGalleryClient({ projects }: { projects: PortfolioProject[] }) {
  const liveReels: ReelCardItem[] = projects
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
        category: p.subcategory?.name || p.category?.name || 'Motion Graphics',
        coverUrl: p.cover_image_url || '/demo/cat-motion-graphics.jpg',
        videoUrl: vid?.url || null,
        description: p.short_description || p.description,
      };
    });

  const allReels =
    liveReels.length >= 6
      ? liveReels
      : [...liveReels, ...DEFAULT_REELS.slice(liveReels.length)];

  const categories = ['All', ...Array.from(new Set(allReels.map((r) => r.category)))];
  const [filter, setFilter] = useState('All');
  const [playing, setPlaying] = useState<ReelCardItem | null>(null);

  const visible = filter === 'All' ? allReels : allReels.filter((r) => r.category === filter);

  return (
    <div>
      {/* Filter Pills */}
      <div className="mb-10 flex flex-wrap items-center gap-2">
        {categories.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setFilter(cat)}
            className={cn(
              'rounded-full px-4 py-2 font-ui text-xs font-medium uppercase tracking-[0.14em] transition-all',
              filter === cat
                ? 'bg-[#C6FF00] font-bold text-[#090B10] shadow-[0_0_18px_rgba(198,255,0,0.28)]'
                : 'border border-[#F5F4EF]/14 bg-[#121620] text-[#9CA3AF] hover:border-[#C6FF00]/50 hover:text-[#F5F4EF]'
            )}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* 9:16 Vertical Reels Grid */}
      <div className="grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-4">
        {visible.map((reel, idx) => (
          <motion.button
            key={reel.id}
            type="button"
            onClick={() => setPlaying(reel)}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.45, delay: idx * 0.04 }}
            className="group relative aspect-[9/16] overflow-hidden rounded-2xl border border-[#F5F4EF]/12 bg-[#121620] text-left transition-all duration-300 hover:-translate-y-1.5 hover:border-[#C6FF00]/70 hover:shadow-[0_24px_60px_rgba(198,255,0,0.14)]"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={reel.coverUrl}
              alt={reel.title}
              className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
            />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#090B10]/92 via-[#090B10]/15 to-transparent" />

            <span className="absolute left-3 top-3 rounded-full bg-[#090B10]/75 px-2.5 py-0.5 font-editorial text-sm text-[#C6FF00] backdrop-blur-md">
              {String(idx + 1).padStart(2, '0')}
            </span>

            <div className="absolute inset-0 flex items-center justify-center">
              <span className="flex h-12 w-12 items-center justify-center rounded-full border border-[#C6FF00]/75 bg-[#090B10]/70 text-[#C6FF00] backdrop-blur-md transition-transform duration-300 group-hover:scale-115">
                <Play className="ml-0.5 h-5 w-5 fill-[#C6FF00]" />
              </span>
            </div>

            <div className="absolute inset-x-0 bottom-0 p-4">
              <p className="font-ui text-[10px] uppercase tracking-[0.16em] text-[#C6FF00]">
                {reel.category}
              </p>
              <h3 className="mt-1 font-display text-sm font-bold text-[#F5F4EF] sm:text-base">
                {reel.title}
              </h3>
            </div>
          </motion.button>
        ))}
      </div>

      {/* Video Lightbox */}
      <AnimatePresence>
        {playing && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4 backdrop-blur-xl"
            onClick={() => setPlaying(null)}
          >
            <motion.div
              initial={{ scale: 0.92, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.92, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-sm overflow-hidden rounded-2xl border border-[#C6FF00]/50 bg-[#121620]"
            >
              <button
                type="button"
                onClick={() => setPlaying(null)}
                className="absolute right-3 top-3 z-20 flex h-9 w-9 items-center justify-center rounded-full border border-white/20 bg-[#090B10]/85 text-white hover:border-[#C6FF00] hover:text-[#C6FF00]"
                aria-label="Close reel"
              >
                <X className="h-4 w-4" />
              </button>

              {playing.videoUrl ? (
                <div>
                  <SmartMedia
                    src={playing.videoUrl}
                    alt={playing.title}
                    type="video"
                    autoPlay
                    poster={playing.coverUrl}
                    className="aspect-[9/16] w-full"
                  />
                  {playing.videoUrl.includes('instagram.com') && (
                    <a
                      href={playing.videoUrl}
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
                    src={playing.coverUrl}
                    alt={playing.title}
                    className="h-full w-full object-cover"
                  />
                  <div
                    style={{ backgroundColor: 'rgba(9,11,16,0.84)' }}
                    className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center backdrop-blur-sm"
                  >
                    <Film className="h-9 w-9" style={{ color: 'var(--accent)' }} />
                    <h4 style={{ color: '#F5F4EF' }} className="mt-3 font-display text-lg font-bold">
                      {playing.title}
                    </h4>
                    <p style={{ color: '#D1D5DB' }} className="mt-2 text-xs leading-relaxed">
                      {playing.description}
                    </p>
                    <p className="mt-4 rounded-full border border-[#C6FF00]/30 bg-[#C6FF00]/10 px-3 py-1 text-[10px] uppercase tracking-[0.14em] text-[#C6FF00]">
                      Still working on it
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
