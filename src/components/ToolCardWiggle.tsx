'use client';

import { motion } from 'framer-motion';
import { ToolIcon } from './ToolIcon';
import { SpotlightCard } from './InteractiveFX';

interface ToolCardWiggleProps {
  name: string;
  category: string;
  proficiency: string;
  proficiencyScore: number;
}

/**
 * Playful interactive skill/tool card.
 * Hovering wiggles and pops the Adobe/Figma icon with spring physics!
 */
export function ToolCardWiggle({
  name,
  category,
  proficiency,
  proficiencyScore,
}: ToolCardWiggleProps) {
  return (
    <motion.div
      whileHover="hover"
      initial="rest"
      className="h-full"
    >
      <SpotlightCard className="glass-surface h-full rounded-2xl border border-[#F5F4EF]/12 p-5 transition-all duration-300 hover:-translate-y-1.5 hover:border-[#C6FF00]/65 hover:shadow-[0_18px_40px_rgba(198,255,0,0.12)]">
        <div className="relative z-20">
          <div className="flex items-start justify-between gap-3">
            <motion.div
              variants={{
                rest: { rotate: 0, scale: 1 },
                hover: {
                  rotate: [0, -10, 10, -6, 6, 0],
                  scale: 1.16,
                  transition: { duration: 0.55, ease: 'easeInOut' },
                },
              }}
              className="origin-center"
            >
              <ToolIcon name={name} />
            </motion.div>

            <span className="rounded-full border border-[#C6FF00]/30 bg-[#C6FF00]/10 px-2.5 py-0.5 font-ui text-[10px] uppercase tracking-[0.12em] text-[#C6FF00]">
              {proficiency}
            </span>
          </div>

          <h3 className="mt-4 font-display text-base font-bold text-[#F5F4EF]">
            {name}
          </h3>
          <p className="mt-0.5 text-xs text-[#9CA3AF]">{category}</p>

          <div className="mt-4 h-1.5 w-full overflow-hidden rounded-full bg-[#090B10]">
            <motion.div
              initial={{ width: 0 }}
              whileInView={{ width: `${Math.min(100, Math.max(10, proficiencyScore))}%` }}
              viewport={{ once: true }}
              transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
              className="h-full rounded-full bg-gradient-to-r from-[#00E5FF] to-[#C6FF00]"
            />
          </div>
        </div>
      </SpotlightCard>
    </motion.div>
  );
}
