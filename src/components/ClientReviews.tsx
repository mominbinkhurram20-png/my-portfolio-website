'use client';

import { motion } from 'framer-motion';
import { MessageSquareQuote, Quote, Star } from 'lucide-react';
import { SpotlightCard } from './InteractiveFX';

export interface ReviewItem {
  id: string;
  name: string;
  role: string;
  rating: number;
  text: string;
  projectType: string;
  isPlaceholder?: boolean;
}

/**
 * Animated dual-direction client reviews showcase.
 * Note: Zero fabricated client testimonials — placeholder slots are clearly marked
 * so real client reviews can be plugged in safely whenever ready!
 */
const DEFAULT_REVIEW_SLOTS: ReviewItem[] = [
  {
    id: 'rev-1',
    name: 'Client Review Slot 01',
    role: 'Replace with real client name & role',
    rating: 5,
    projectType: 'Social Media Design',
    text: 'Verified client feedback will appear here once added. Share your real client review text and I will publish it straight into this animated card.',
    isPlaceholder: true,
  },
  {
    id: 'rev-2',
    name: 'Client Review Slot 02',
    role: 'Replace with real client name & role',
    rating: 5,
    projectType: 'Brand Identity',
    text: 'Reserved for authentic client feedback highlighting brand consistency, turnaround speed, and creative direction.',
    isPlaceholder: true,
  },
  {
    id: 'rev-3',
    name: 'Client Review Slot 03',
    role: 'Replace with real client name & role',
    rating: 5,
    projectType: 'Motion & Reels',
    text: 'Ready for a real client testimonial about your CapCut reels, visual pacing, and campaign performance.',
    isPlaceholder: true,
  },
  {
    id: 'rev-4',
    name: 'Client Review Slot 04',
    role: 'Replace with real client name & role',
    rating: 5,
    projectType: 'UI/UX Design',
    text: 'Space reserved for a real client quote on layout clarity, design thinking, and collaboration experience.',
    isPlaceholder: true,
  },
];

interface ClientReviewsProps {
  reviews?: ReviewItem[];
}

export function ClientReviews({ reviews = DEFAULT_REVIEW_SLOTS }: ClientReviewsProps) {
  // Never show placeholder template review cards to paying clients!
  if (!reviews.length || reviews.every((r) => r.isPlaceholder)) {
    return null;
  }

  const repeated = [...reviews, ...reviews];

  return (
    <section className="isolate relative z-0 overflow-hidden border-t border-[#F5F4EF]/10 py-20 md:py-28">
      <div className="mx-auto max-w-7xl px-6 md:px-10">
        <div className="mb-12 flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <p className="inline-flex items-center gap-2 font-ui text-xs uppercase tracking-[0.22em] text-[#C6FF00]">
              <MessageSquareQuote className="h-3.5 w-3.5" />
              Client Reviews
            </p>
            <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-[#F5F4EF] sm:text-4xl md:text-5xl">
              Words from people I&apos;ve{' '}
              <span style={{ color: 'var(--accent-text)' }}>Worked</span> with.
            </h2>
          </div>

          <div className="inline-flex items-center gap-2 rounded-full border border-[#F5F4EF]/12 bg-[#121620] px-4 py-2 text-xs text-[#9CA3AF]">
            <div className="flex items-center gap-0.5 text-[#C6FF00]">
              {Array.from({ length: 5 }).map((_, i) => (
                <Star key={i} className="h-3.5 w-3.5 fill-[#C6FF00]" />
              ))}
            </div>
            <span>Hover any card to pause</span>
          </div>
        </div>
      </div>

      {/* Smooth Infinite Animated Review Marquee with Edge Fades */}
      <div className="relative w-full">
        <div className="pointer-events-none absolute inset-y-0 left-0 z-20 w-16 bg-gradient-to-r from-[var(--bg-main)] to-transparent sm:w-28" />
        <div className="pointer-events-none absolute inset-y-0 right-0 z-20 w-16 bg-gradient-to-l from-[var(--bg-main)] to-transparent sm:w-28" />

        <div className="animate-marquee flex items-stretch gap-5 px-6 py-4">
          {repeated.map((review, idx) => (
            <motion.div
              key={`${review.id}-${idx}`}
              whileHover={{ y: -6, scale: 1.02 }}
              transition={{ type: 'spring', stiffness: 300, damping: 22 }}
              className="w-[300px] shrink-0 sm:w-[360px]"
            >
              <SpotlightCard className="glass-surface flex h-full flex-col justify-between rounded-2xl border border-[#F5F4EF]/12 p-6 transition-colors hover:border-[#C6FF00]/60">
                <div className="relative z-20">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-0.5 text-[#C6FF00]">
                      {Array.from({ length: review.rating }).map((_, sIdx) => (
                        <Star key={sIdx} className="h-3.5 w-3.5 fill-[#C6FF00]" />
                      ))}
                    </div>
                    <Quote className="h-5 w-5 text-[#C6FF00]/45" />
                  </div>

                  <p className="mt-4 text-sm leading-relaxed text-[#F5F4EF]/90">
                    &ldquo;{review.text}&rdquo;
                  </p>
                </div>

                <div className="relative z-20 mt-6 flex items-center justify-between gap-3 border-t border-[#F5F4EF]/10 pt-4">
                  <div className="flex min-w-0 items-center gap-3">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#C6FF00]/40 bg-[#C6FF00]/12 font-display text-sm font-bold text-[#C6FF00]">
                      {review.name.charAt(0).toUpperCase()}
                    </span>
                    <div className="min-w-0">
                      <p className="truncate font-display text-sm font-bold text-[#F5F4EF]">
                        {review.name}
                      </p>
                      <p className="truncate text-[11px] text-[#9CA3AF]">
                        {review.role}
                      </p>
                    </div>
                  </div>
                  <span className="shrink-0 rounded-full border border-[#F5F4EF]/12 bg-[#090B10]/65 px-2.5 py-1 font-ui text-[9px] uppercase tracking-[0.14em] text-[#C6FF00]">
                    {review.projectType}
                  </span>
                </div>
              </SpotlightCard>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
