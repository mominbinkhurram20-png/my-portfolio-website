'use client';

import { motion } from 'framer-motion';
import { Briefcase, Calendar, MapPin } from 'lucide-react';
import type { ExperienceEntry } from '@/lib/types';
import { SpotlightCard } from './InteractiveFX';

interface HorizontalTimelineProps {
  entries: ExperienceEntry[];
}

/**
 * Responsive Experience Timeline:
 * - Desktop (md+): Left-to-right alternating horizontal rail (BELOW → ABOVE → BELOW → ABOVE).
 * - Mobile (<md): Crisp vertical glowing timeline with left node rail & full-width readable cards.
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

  if (chronological.length === 0) return null;

  return (
    <div className="w-full">
      {/* ================================================================
          MOBILE (<md): Clean Vertical Timeline (Zero Cramping / Zero Cut-Off)
          ================================================================ */}
      <div className="relative space-y-5 pl-7 md:hidden">
        {/* Glowing Vertical Left Rail */}
        <div
          className="pointer-events-none absolute bottom-3 left-[9px] top-3 w-[2px] bg-gradient-to-b from-[#00E5FF] via-[#C6FF00] to-[#C6FF00]/60 shadow-[0_0_12px_rgba(198,255,0,0.45)]"
          aria-hidden="true"
        />

        {[...chronological].reverse().map((exp, idx) => (
          <motion.div
            key={`mob-${exp.id}`}
            initial={{ opacity: 0, x: -16 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: '-30px' }}
            transition={{ duration: 0.45, delay: idx * 0.08, ease: [0.22, 1, 0.36, 1] }}
            className="relative"
          >
            {/* Pulsing Node Dot on Rail */}
            <span className="absolute -left-[27px] top-5 flex h-5 w-5 items-center justify-center rounded-full border-2 border-[#C6FF00] bg-[#090B10] shadow-[0_0_12px_rgba(198,255,0,0.55)]">
              <span className="h-2 w-2 rounded-full bg-[#C6FF00]" />
            </span>

            <SpotlightCard
              tilt={false}
              className="glass-surface rounded-2xl border border-[#F5F4EF]/12 p-4"
            >
              <TimelineCardContent entry={exp} index={chronological.length - idx} />
            </SpotlightCard>
          </motion.div>
        ))}
      </div>

      {/* ================================================================
          DESKTOP / TABLET (md+): Left-to-Right Alternating Horizontal Rail
          ================================================================ */}
      <div className="hidden md:block">
        <div className="mb-4 flex items-center justify-between text-xs text-[#9CA3AF]">
          <span className="font-ui uppercase tracking-[0.18em]">
            2024 → Present · Career Journey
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
                  className="group relative grid h-[440px] grid-rows-[1fr_32px_1fr] items-center"
                >
                  {/* TOP SLOT */}
                  <div className="flex h-full flex-col justify-end">
                    {isAbove && (
                      <>
                        <SpotlightCard className="glass-surface rounded-2xl border border-[#F5F4EF]/12 p-5 transition-all duration-300 group-hover:-translate-y-1 group-hover:border-[#C6FF00]/60 group-hover:shadow-[0_18px_45px_rgba(198,255,0,0.08)]">
                          <TimelineCardContent entry={exp} index={idx + 1} />
                        </SpotlightCard>
                        <div className="mx-auto h-7 w-[2px] bg-gradient-to-b from-[#F5F4EF]/20 to-[#C6FF00] transition-all group-hover:shadow-[0_0_12px_#C6FF00]" />
                      </>
                    )}
                  </div>

                  {/* CENTER NODE DOT */}
                  <div className="relative z-10 flex items-center justify-center">
                    <span className="absolute h-8 w-8 rounded-full bg-[#C6FF00]/10 opacity-0 blur-sm transition-opacity duration-300 group-hover:opacity-100" />
                    <span className="relative flex h-5 w-5 items-center justify-center rounded-full border-2 border-[#C6FF00] bg-[#090B10] shadow-[0_0_14px_rgba(198,255,0,0.55)] transition-transform duration-300 group-hover:scale-125">
                      <span className="h-2 w-2 rounded-full bg-[#C6FF00]" />
                    </span>
                  </div>

                  {/* BOTTOM SLOT */}
                  <div className="flex h-full flex-col justify-start">
                    {!isAbove && (
                      <>
                        <div className="mx-auto h-7 w-[2px] bg-gradient-to-t from-[#F5F4EF]/20 to-[#C6FF00] transition-all group-hover:shadow-[0_0_12px_#C6FF00]" />
                        <SpotlightCard className="glass-surface rounded-2xl border border-[#F5F4EF]/12 p-5 transition-all duration-300 group-hover:translate-y-1 group-hover:border-[#C6FF00]/60 group-hover:shadow-[0_18px_45px_rgba(198,255,0,0.08)]">
                          <TimelineCardContent entry={exp} index={idx + 1} />
                        </SpotlightCard>
                      </>
                    )}
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </div>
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
        <p className="mt-3 text-xs leading-relaxed text-[#9CA3AF] md:line-clamp-2">
          {entry.highlights[0]}
        </p>
      )}
    </div>
  );
}
