'use client';

import { useState, type MouseEvent } from 'react';
import { motion } from 'framer-motion';
import { Sparkles, Layers, Film } from 'lucide-react';

/**
 * Interactive 3D parallax floating visual showcase for the Hero section.
 * All cards & orbital rings continuously float in staggered rhythms!
 */
export function FuturisticHeroVisual() {
  const [offset, setOffset] = useState({ x: 0, y: 0 });

  const onMove = (e: MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    setOffset({ x, y });
  };

  const onLeave = () => setOffset({ x: 0, y: 0 });

  return (
    <div
      onMouseMove={onMove}
      onMouseLeave={onLeave}
      className="relative mx-auto flex h-[390px] w-full max-w-[600px] items-center justify-center overflow-visible p-4 sm:h-[490px] sm:p-8 lg:h-[530px]"
    >
      {/* Slowly Spinning Outer Orbit Ring (larger radius, zero clipping!) */}
      <div
        className="pointer-events-none absolute h-[290px] w-[290px] sm:h-[420px] sm:w-[420px] lg:h-[445px] lg:w-[445px]"
        style={{
          transform: `translate(${offset.x * -14}px, ${offset.y * -14}px)`,
          transition: 'transform 0.3s ease-out',
        }}
      >
        <div className="animate-spin-slow relative h-full w-full rounded-full border border-[#C6FF00]/25">
          <span className="absolute -top-1.5 left-1/2 h-3 w-3 -translate-x-1/2 rounded-full bg-[#C6FF00] shadow-[0_0_14px_#C6FF00]" />
        </div>
      </div>

      {/* Inner Orbit Ring */}
      <div
        className="pointer-events-none absolute h-[230px] w-[230px] sm:h-[325px] sm:w-[325px]"
        style={{
          transform: `translate(${offset.x * 10}px, ${offset.y * 10}px)`,
          transition: 'transform 0.3s ease-out',
        }}
      >
        <div
          className="animate-spin-slow relative h-full w-full rounded-full border border-dashed border-[#00E5FF]/30"
          style={{ animationDirection: 'reverse', animationDuration: '24s' }}
        >
          <span className="absolute -bottom-1 right-1/3 h-2.5 w-2.5 rounded-full bg-[#00E5FF] shadow-[0_0_12px_#00E5FF]" />
        </div>
      </div>

      {/* Back Card Left — Brand Identity (Continuous Float Alt) */}
      <div
        style={{
          transform: `translate(${offset.x * -22}px, ${offset.y * -16}px)`,
          transition: 'transform 0.2s ease-out',
        }}
        className="absolute left-3 top-5 sm:left-4 sm:top-6"
      >
        <motion.div
          initial={{ opacity: 0, x: -30 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.7, delay: 0.2 }}
          className="animate-float-alt w-36 overflow-hidden rounded-2xl border border-[#F5F4EF]/15 bg-[#121620] shadow-[0_24px_55px_rgba(0,0,0,0.65)] sm:w-48 lg:w-52"
        >
          <div className="aspect-[4/3] overflow-hidden">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/demo/cat-brand-identity.jpg"
              alt="Brand Identity"
              className="h-full w-full object-cover"
            />
          </div>
          <div className="flex items-center gap-2 px-3 py-2 font-ui text-[10px] uppercase tracking-[0.16em] text-[#9CA3AF]">
            <Sparkles className="h-3 w-3 text-[#C6FF00]" />
            Brand Identity
          </div>
        </motion.div>
      </div>

      {/* Back Card Right — Motion Graphics (Continuous Float Gentle) */}
      <div
        style={{
          transform: `translate(${offset.x * 26}px, ${offset.y * 18}px)`,
          transition: 'transform 0.2s ease-out',
        }}
        className="absolute bottom-5 right-3 sm:bottom-6 sm:right-4"
      >
        <motion.div
          initial={{ opacity: 0, x: 30 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.7, delay: 0.3 }}
          className="animate-float-gentle w-36 overflow-hidden rounded-2xl border border-[#00E5FF]/30 bg-[#121620] shadow-[0_24px_55px_rgba(0,0,0,0.65)] sm:w-48 lg:w-52"
        >
          <div className="aspect-[4/3] overflow-hidden">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/demo/cat-motion-graphics.jpg"
              alt="Motion Graphics"
              className="h-full w-full object-cover"
            />
          </div>
          <div className="flex items-center gap-2 px-3 py-2 font-ui text-[10px] uppercase tracking-[0.16em] text-[#00E5FF]">
            <Film className="h-3 w-3" />
            Motion &amp; Reels
          </div>
        </motion.div>
      </div>

      {/* Center Hero Card — Social Media Design (Continuous Float Slow) */}
      <div
        style={{
          transform: `perspective(900px) rotateX(${offset.y * -10}deg) rotateY(${offset.x * 10}deg)`,
          transition: 'transform 0.15s ease-out',
        }}
        className="relative z-20"
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.7, delay: 0.1 }}
          className="animate-float-slow glass-surface w-52 overflow-hidden rounded-2xl border border-[#C6FF00]/55 shadow-[0_32px_80px_rgba(0,0,0,0.75),0_0_40px_rgba(198,255,0,0.16)] sm:w-72"
        >
          <div className="relative aspect-[4/3] overflow-hidden">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/demo/cat-social-media.jpg"
              alt="Social Media Design Showcase"
              className="h-full w-full object-cover"
            />
            <span className="absolute right-3 top-3 rounded-full bg-[#C6FF00] px-2.5 py-0.5 font-ui text-[10px] font-bold uppercase tracking-[0.12em] text-[#090B10]">
              Core Craft
            </span>
          </div>
          <div className="p-4">
            <div className="flex items-center gap-2 font-ui text-[10px] uppercase tracking-[0.18em] text-[#C6FF00]">
              <Layers className="h-3 w-3" />
              Social Media
            </div>
            <p className="mt-1 font-display text-lg font-bold text-[#F5F4EF]">
              Social Media Design
            </p>
            <p className="mt-0.5 text-xs text-[#9CA3AF]">
              Scroll-stopping campaigns built for brands that want attention.
            </p>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
