'use client';

import { motion } from 'framer-motion';
import { Sparkles } from 'lucide-react';
import {
  AntigravityLogo,
  ChatGPTLogo,
  ClaudeLogo,
  ElevenLabsLogo,
  GoogleFlowLogo,
} from './ToolIcon';
import { SpotlightCard } from './InteractiveFX';

const AI_STACK = [
  { name: 'Antigravity', role: 'AI Dev & Creative Studio', Icon: AntigravityLogo },
  { name: 'Google Flow', role: 'AI Video & Visual Gen', Icon: GoogleFlowLogo },
  { name: 'Claude', role: 'Concept & Copywriting', Icon: ClaudeLogo },
  { name: 'ChatGPT', role: 'Strategy & Ideation', Icon: ChatGPTLogo },
  { name: 'ElevenLabs', role: 'AI Voice & Audio Design', Icon: ElevenLabsLogo },
];

export function AiToolsCard() {
  return (
    <SpotlightCard className="glass-surface mt-5 rounded-2xl border border-[#F5F4EF]/12 p-6 transition-colors hover:border-[#C6FF00]/60">
      <div className="relative z-20">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#C6FF00]/12 text-[#C6FF00]">
              <Sparkles className="h-4 w-4" />
            </span>
            <div>
              <h3 className="font-display text-lg font-bold text-[#F5F4EF]">AI Tools</h3>
              <p className="text-xs text-[#9CA3AF]">
                Modern AI workflow powering faster concepts, video &amp; audio.
              </p>
            </div>
          </div>
          <span className="rounded-full border border-[#C6FF00]/30 bg-[#C6FF00]/10 px-3 py-1 font-ui text-[10px] uppercase tracking-[0.14em] text-[#C6FF00]">
            AI-Enhanced Workflow
          </span>
        </div>

        <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {AI_STACK.map(({ name, role, Icon }) => (
            <motion.div
              key={name}
              whileHover={{ y: -4, scale: 1.03 }}
              transition={{ type: 'spring', stiffness: 320, damping: 18 }}
              className="group flex flex-col items-start gap-2.5 rounded-xl border border-[#F5F4EF]/10 bg-[#090B10]/65 p-3.5 transition-colors hover:border-[#C6FF00]/60"
            >
              <motion.span
                whileHover={{ rotate: [0, -10, 10, 0] }}
                transition={{ duration: 0.45 }}
                className={`flex h-9 w-9 items-center justify-center overflow-hidden rounded-lg border ${
                  name === 'Antigravity'
                    ? 'border-white/25 bg-white text-[#090B10]'
                    : 'border-[#F5F4EF]/12 bg-[#121620] text-[#F5F4EF]'
                }`}
              >
                <Icon className={name === 'Antigravity' ? 'h-7 w-7' : 'h-5 w-5'} />
              </motion.span>
              <div>
                <p className="font-display text-sm font-semibold text-[#F5F4EF]">{name}</p>
                <p className="text-[11px] leading-snug text-[#9CA3AF]">{role}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </SpotlightCard>
  );
}
