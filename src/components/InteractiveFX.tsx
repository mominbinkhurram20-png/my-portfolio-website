'use client';

import { useEffect, useRef, useState, type MouseEvent, type ReactNode } from 'react';
import { motion, useMotionValue, useScroll, useSpring } from 'framer-motion';
import { cn } from '@/lib/utils';

/**
 * Global ambient futuristic cursor spotlight + slim scroll progress bar.
 * Runs only on pointer:fine desktop devices so touch remains clean and fast.
 */
export function InteractiveBackdrop() {
  const { scrollYProgress } = useScroll();
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 200,
    damping: 30,
    restDelta: 0.001,
  });

  const cursorX = useMotionValue(-400);
  const cursorY = useMotionValue(-400);
  const glowX = useSpring(cursorX, { stiffness: 120, damping: 24 });
  const glowY = useSpring(cursorY, { stiffness: 120, damping: 24 });
  const [hasFinePointer, setHasFinePointer] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(pointer: fine)');
    setHasFinePointer(mq.matches);
    if (!mq.matches) return;

    const onMove = (e: globalThis.MouseEvent) => {
      cursorX.set(e.clientX);
      cursorY.set(e.clientY);
    };

    window.addEventListener('mousemove', onMove, { passive: true });
    return () => window.removeEventListener('mousemove', onMove);
  }, [cursorX, cursorY]);

  return (
    <>
      {/* Top Scroll Progress Rail */}
      <motion.div
        style={{ scaleX: smoothProgress, transformOrigin: '0% 50%' }}
        className="fixed inset-x-0 top-0 z-50 h-[2px] bg-gradient-to-r from-[#C6FF00] via-[#00E5FF] to-[#C6FF00]"
      />

      {/* Ambient Space Glows */}
      <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden" aria-hidden="true">
        <div className="absolute -left-40 top-[-10%] h-[520px] w-[520px] rounded-full bg-[#C6FF00]/[0.055] blur-[160px]" />
        <div className="absolute -right-40 top-[28%] h-[520px] w-[520px] rounded-full bg-[#00E5FF]/[0.05] blur-[160px]" />
        <div className="absolute bottom-[-12%] left-[32%] h-[440px] w-[440px] rounded-full bg-[#C6FF00]/[0.04] blur-[150px]" />

        {/* Dynamic Cursor-Following Spotlight */}
        {hasFinePointer && (
          <motion.div
            style={{
              x: glowX,
              y: glowY,
              translateX: '-50%',
              translateY: '-50%',
            }}
            className="h-[460px] w-[460px] rounded-full bg-[radial-gradient(circle,rgba(198,255,0,0.11)_0%,rgba(0,229,255,0.045)_38%,transparent_72%)]"
          />
        )}
      </div>
    </>
  );
}

/**
 * Interactive mouse-tracking spotlight + subtle 3D tilt container.
 */
interface SpotlightCardProps {
  children: ReactNode;
  className?: string;
  tilt?: boolean;
  glowColor?: string;
}

export function SpotlightCard({
  children,
  className,
  tilt = true,
  glowColor = 'rgba(198,255,0,0.16)',
}: SpotlightCardProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [spot, setSpot] = useState({ x: 50, y: 50, active: false });
  const [rot, setRot] = useState({ x: 0, y: 0 });

  const handleMove = (e: MouseEvent<HTMLDivElement>) => {
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    setSpot({ x: px * 100, y: py * 100, active: true });
    if (tilt) {
      setRot({
        x: (0.5 - py) * 7,
        y: (px - 0.5) * 7,
      });
    }
  };

  const handleLeave = () => {
    setSpot((s) => ({ ...s, active: false }));
    setRot({ x: 0, y: 0 });
  };

  return (
    <div
      ref={ref}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      style={{
        transform: tilt
          ? `perspective(900px) rotateX(${rot.x}deg) rotateY(${rot.y}deg)`
          : undefined,
        transition: spot.active
          ? 'transform 0.12s ease-out'
          : 'transform 0.45s cubic-bezier(0.22, 1, 0.36, 1)',
      }}
      className={cn('relative overflow-hidden', className)}
    >
      {/* Dynamic cursor spotlight sheen */}
      <div
        className="pointer-events-none absolute inset-0 z-10 transition-opacity duration-300"
        style={{
          opacity: spot.active ? 1 : 0,
          background: `radial-gradient(380px circle at ${spot.x}% ${spot.y}%, ${glowColor}, transparent 65%)`,
        }}
        aria-hidden="true"
      />
      {children}
    </div>
  );
}

/**
 * Infinite smooth discipline ticker marquee.
 */
export function DisciplineMarquee({ items }: { items: string[] }) {
  const repeated = [...items, ...items, ...items, ...items];
  return (
    <div className="relative overflow-hidden border-y border-[#F5F4EF]/10 bg-[#0D1017]/80 py-4 backdrop-blur-md">
      <div className="animate-marquee flex items-center gap-8">
        {repeated.map((item, idx) => (
          <div key={`${item}-${idx}`} className="flex items-center gap-8 whitespace-nowrap">
            <span className="font-ui text-xs font-medium uppercase tracking-[0.26em] text-[#F5F4EF]/75">
              {item}
            </span>
            <span className="h-1.5 w-1.5 rounded-full bg-[#C6FF00] shadow-[0_0_10px_#C6FF00]" />
          </div>
        ))}
      </div>
    </div>
  );
}
