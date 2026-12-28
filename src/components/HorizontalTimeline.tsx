'use client';

import { useState, useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowUpRight,
  Briefcase,
  Calendar,
  ChevronLeft,
  ChevronRight,
  MapPin,
  Sparkles,
  X,
} from 'lucide-react';
import type { ExperienceEntry } from '@/lib/types';
import { SpotlightCard } from './InteractiveFX';

interface HorizontalTimelineProps {
  entries: ExperienceEntry[];
}

/**
 * Responsive Interactive Experience Timeline:
 * - Desktop (md+): Left-to-right alternating horizontal rail (BELOW → ABOVE → BELOW → ABOVE).
 * - Mobile (<md): Crisp top-to-bottom vertical glowing timeline.
 * - Clicking ANY card opens a rich glassmorphic Role Detail Modal with full rewritten highlights!
 */
export function HorizontalTimeline({ entries }: HorizontalTimelineProps) {
  const chronological = [...entries].sort((a, b) => {
    const getStartTimestamp = (label: string) => {
      const startPart = label.split(/[–-]/)[0]?.trim() || label;
      const parsed = Date.parse(startPart);
      return Number.isNaN(parsed) ? 0 : parsed;
    };
    return getStartTimestamp(a.period_label) - getStartTimestamp(b.period_label);
  });

  const [activeIdx, setActiveIdx] = useState<number | null>(null);

  useEffect(() => {
    if (activeIdx === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActiveIdx(null);
      if (e.key === 'ArrowRight') setActiveIdx((i) => (i === null ? null : (i + 1) % chronological.length));
      if (e.key === 'ArrowLeft')
        setActiveIdx((i) =>
          i === null ? null : (i - 1 + chronological.length) % chronological.length
        );
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKey);
    };
  }, [activeIdx, chronological.length]);

  if (chronological.length === 0) return null;

  const activeEntry = activeIdx !== null ? chronological[activeIdx] : null;

  return (
    <div className="w-full">
      {/* MOBILE (<md): Top-to-Bottom Vertical Timeline */}
      <div className="relative space-y-5 pl-7 md:hidden">
        <div
          className="pointer-events-none absolute bottom-3 left-[9px] top-3 w-[2px] bg-gradient-to-b from-[#00E5FF] via-[#C6FF00] to-[#C6FF00]/60 shadow-[0_0_12px_rgba(198,255,0,0.45)]"
          aria-hidden="true"
        />

        {[...chronological].reverse().map((exp, revIdx) => {
          const realIdx = chronological.length - 1 - revIdx;
          return (
            <motion.button
              key={`mob-${exp.id}`}
              type="button"
              onClick={() => setActiveIdx(realIdx)}
              initial={{ opacity: 0, x: -16 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, margin: '-30px' }}
              transition={{ duration: 0.45, delay: revIdx * 0.08, ease: [0.22, 1, 0.36, 1] }}
              className="group relative block w-full text-left"
            >
              <span className="absolute -left-[27px] top-5 flex h-5 w-5 items-center justify-center rounded-full border-2 border-[#C6FF00] bg-[#090B10] shadow-[0_0_12px_rgba(198,255,0,0.55)]">
                <span className="h-2 w-2 rounded-full bg-[#C6FF00]" />
              </span>

              <SpotlightCard
                tilt={false}
                className="glass-surface rounded-2xl border border-[#F5F4EF]/12 p-4 transition-colors group-hover:border-[#C6FF00]/60"
              >
                <TimelineCardContent entry={exp} index={realIdx + 1} />
              </SpotlightCard>
            </motion.button>
          );
        })}
      </div>

      {/* DESKTOP / TABLET (md+): Left-to-Right Alternating Horizontal Rail */}
      <div className="hidden md:block">
        <div className="mb-4 flex items-center justify-between text-xs text-[#9CA3AF]">
          <span className="font-ui uppercase tracking-[0.18em]">
            2024 → Present · Click any role to read full story
          </span>
          <span className="inline-flex items-center gap-2">
            <span className="h-1.5 w-1.5 rounded-full bg-[#C6FF00] shadow-[0_0_8px_#C6FF00]" />
            Career Path
          </span>
        </div>

        <div className="timeline-scroll relative overflow-x-auto pb-6 pt-4">
          <div
            className="relative grid min-w-[780px] items-center gap-4 px-2 lg:min-w-full lg:gap-5"
            style={{
              gridTemplateColumns: `repeat(${chronological.length}, minmax(185px, 1fr))`,
            }}
          >
            {/* Glowing Horizontal Center Rail */}
            <div className="pointer-events-none absolute inset-x-0 top-1/2 -translate-y-1/2 px-6">
              <div className="h-[2px] w-full bg-[#F5F4EF]/12" />
              <motion.div
                initial={{ scaleX: 0 }}
                whileInView={{ scaleX: 1 }}
                viewport={{ once: true, margin: '-60px' }}
                transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1] }}
                style={{ transformOrigin: '0% 50%' }}
                className="absolute inset-x-6 top-0 h-[2px] bg-gradient-to-r from-[#00E5FF] via-[#C6FF00] to-[#C6FF00] shadow-[0_0_16px_rgba(198,255,0,0.6)]"
              />
            </div>

            {chronological.map((exp, idx) => {
              const isAbove = idx % 2 === 1;

              return (
                <motion.div
                  key={exp.id}
                  initial={{ opacity: 0, y: isAbove ? -28 : 28 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: '-40px' }}
                  transition={{
                    duration: 0.6,
                    delay: idx * 0.12,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  className="group relative grid h-[460px] grid-rows-[1fr_32px_1fr] items-center"
                >
                  {/* TOP SLOT */}
                  <div className="flex h-full flex-col justify-end">
                    {isAbove && (
                      <>
                        <button
                          type="button"
                          onClick={() => setActiveIdx(idx)}
                          className="w-full text-left focus:outline-none"
                        >
                          <SpotlightCard className="glass-surface rounded-2xl border border-[#F5F4EF]/12 p-5 transition-all duration-300 group-hover:-translate-y-1.5 group-hover:border-[#C6FF00]/70 group-hover:shadow-[0_18px_45px_rgba(198,255,0,0.1)]">
                            <TimelineCardContent entry={exp} index={idx + 1} />
                          </SpotlightCard>
                        </button>
                        <div className="mx-auto h-7 w-[2px] bg-gradient-to-b from-[#F5F4EF]/20 to-[#C6FF00] transition-all group-hover:shadow-[0_0_12px_#C6FF00]" />
                      </>
                    )}
                  </div>

                  {/* CENTER NODE DOT */}
                  <button
                    type="button"
                    onClick={() => setActiveIdx(idx)}
                    aria-label={`Inspect ${exp.company}`}
                    className="relative z-10 flex items-center justify-center focus:outline-none"
                  >
                    <span className="absolute h-9 w-9 rounded-full bg-[#C6FF00]/15 opacity-0 blur-sm transition-opacity duration-300 group-hover:opacity-100" />
                    <span className="relative flex h-5 w-5 items-center justify-center rounded-full border-2 border-[#C6FF00] bg-[#090B10] shadow-[0_0_14px_rgba(198,255,0,0.55)] transition-transform duration-300 group-hover:scale-125">
                      <span className="h-2 w-2 rounded-full bg-[#C6FF00]" />
                    </span>
                  </button>

                  {/* BOTTOM SLOT */}
                  <div className="flex h-full flex-col justify-start">
                    {!isAbove && (
                      <>
                        <div className="mx-auto h-7 w-[2px] bg-gradient-to-t from-[#F5F4EF]/20 to-[#C6FF00] transition-all group-hover:shadow-[0_0_12px_#C6FF00]" />
                        <button
                          type="button"
                          onClick={() => setActiveIdx(idx)}
                          className="w-full text-left focus:outline-none"
                        >
                          <SpotlightCard className="glass-surface rounded-2xl border border-[#F5F4EF]/12 p-5 transition-all duration-300 group-hover:translate-y-1.5 group-hover:border-[#C6FF00]/70 group-hover:shadow-[0_18px_45px_rgba(198,255,0,0.1)]">
                            <TimelineCardContent entry={exp} index={idx + 1} />
                          </SpotlightCard>
                        </button>
                      </>
                    )}
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </div>

      {/* FULL ROLE DETAIL MODAL (Click any Experience Card) */}
      <AnimatePresence>
        {activeEntry && activeIdx !== null && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[200] flex items-center justify-center bg-black/82 p-4 backdrop-blur-xl"
            onClick={() => setActiveIdx(null)}
            role="dialog"
            aria-modal="true"
            aria-label={activeEntry.company}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 18 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 12 }}
              transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="glass-surface relative max-h-[88vh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-[#C6FF00]/45 p-6 shadow-[0_32px_90px_rgba(0,0,0,0.85),0_0_45px_var(--accent-soft)] sm:p-8"
            >
              <button
                type="button"
                onClick={() => setActiveIdx(null)}
                className="absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-full border border-[#F5F4EF]/15 bg-[#090B10]/85 text-[#F5F4EF] transition-colors hover:border-[#C6FF00] hover:text-[#C6FF00]"
                aria-label="Close role details"
              >
                <X className="h-4 w-4" />
              </button>

              <div className="flex flex-wrap items-center gap-2.5 pr-12">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#C6FF00]/35 bg-[#C6FF00]/12 px-3 py-1 font-ui text-[11px] font-semibold uppercase tracking-[0.14em] text-[#C6FF00]">
                  <Calendar className="h-3 w-3" />
                  {activeEntry.period_label}
                </span>
                {activeEntry.location && (
                  <span className="inline-flex items-center gap-1 rounded-full border border-[#F5F4EF]/12 bg-[#090B10]/65 px-3 py-1 text-xs text-[#9CA3AF]">
                    <MapPin className="h-3 w-3 text-[#00E5FF]" />
                    {activeEntry.location}
                  </span>
                )}
              </div>

              <div className="mt-5 flex items-baseline gap-3">
                <span className="font-editorial text-4xl leading-none text-[#C6FF00]/80">
                  0{activeIdx + 1}
                </span>
                <h3 className="font-display text-2xl font-bold tracking-tight text-[#F5F4EF] sm:text-3xl">
                  {activeEntry.company}
                </h3>
              </div>

              <p className="mt-1.5 inline-flex items-center gap-2 font-ui text-xs font-semibold uppercase tracking-[0.18em] text-[#00E5FF]">
                <Briefcase className="h-3.5 w-3.5" />
                {activeEntry.role}
              </p>

              {/* Key Contributions */}
              <div className="mt-7 border-t border-[#F5F4EF]/10 pt-6">
                <p className="mb-4 inline-flex items-center gap-2 font-ui text-[11px] font-semibold uppercase tracking-[0.2em] text-[#C6FF00]">
                  <Sparkles className="h-3.5 w-3.5" />
                  Key Contributions &amp; Craft
                </p>

                <ul className="space-y-3.5">
                  {activeEntry.highlights.map((item, hIdx) => (
                    <motion.li
                      key={hIdx}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ duration: 0.3, delay: hIdx * 0.05 }}
                      className="flex items-start gap-3 rounded-xl border border-[#F5F4EF]/8 bg-[#090B10]/55 p-3.5 text-sm leading-relaxed text-[#F5F4EF]/90"
                    >
                      <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-[#C6FF00] shadow-[0_0_8px_#C6FF00]" />
                      <span>{item}</span>
                    </motion.li>
                  ))}
                </ul>
              </div>

              {/* Prev / Next Navigation */}
              <div className="mt-7 flex items-center justify-between gap-3 border-t border-[#F5F4EF]/10 pt-5">
                <button
                  type="button"
                  onClick={() =>
                    setActiveIdx((activeIdx - 1 + chronological.length) % chronological.length)
                  }
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#F5F4EF]/15 px-4 py-2 font-ui text-[11px] uppercase tracking-[0.14em] text-[#F5F4EF] transition-colors hover:border-[#C6FF00] hover:text-[#C6FF00]"
                >
                  <ChevronLeft className="h-3.5 w-3.5" />
                  Previous Role
                </button>
                <span className="text-xs text-[#9CA3AF]">
                  {activeIdx + 1} / {chronological.length}
                </span>
                <button
                  type="button"
                  onClick={() => setActiveIdx((activeIdx + 1) % chronological.length)}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#C6FF00] px-4 py-2 font-ui text-[11px] font-bold uppercase tracking-[0.14em] text-[#090B10] transition-transform hover:-translate-y-0.5"
                >
                  Next Role
                  <ChevronRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function TimelineCardContent({
  entry,
  index,
}: {
  entry: ExperienceEntry;
  index: number;
}) {
  return (
    <div className="relative z-20">
      <div className="flex items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-[#C6FF00]/30 bg-[#C6FF00]/10 px-2.5 py-0.5 font-ui text-[10px] font-medium uppercase tracking-[0.12em] text-[#C6FF00]">
          <Calendar className="h-2.5 w-2.5 shrink-0" />
          <span>{entry.period_label}</span>
        </span>
        <span className="shrink-0 font-editorial text-lg leading-none text-[#9CA3AF]/60">
          0{index}
        </span>
      </div>

      <h3 className="mt-3 font-display text-lg font-bold leading-snug text-[#F5F4EF] transition-colors group-hover:text-[#C6FF00]">
        {entry.company}
      </h3>

      <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#9CA3AF]">
        <span className="inline-flex items-center gap-1 font-medium text-[#F5F4EF]/85">
          <Briefcase className="h-3 w-3 shrink-0 text-[#00E5FF]" />
          {entry.role}
        </span>
        {entry.location && (
          <span className="inline-flex items-center gap-1">
            <MapPin className="h-3 w-3 shrink-0 text-[#9CA3AF]" />
            {entry.location}
          </span>
        )}
      </div>

      {entry.highlights[0] && (
        <p className="mt-3 line-clamp-2 text-xs leading-relaxed text-[#9CA3AF]">
          {entry.highlights[0]}
        </p>
      )}

      <div className="mt-3.5 inline-flex items-center gap-1 font-ui text-[10px] font-semibold uppercase tracking-[0.16em] text-[#C6FF00] transition-transform group-hover:translate-x-0.5">
        <span>Read Full Details</span>
        <ArrowUpRight className="h-3 w-3" />
      </div>
    </div>
  );
}
