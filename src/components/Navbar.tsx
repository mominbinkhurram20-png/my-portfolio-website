'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { motion } from 'framer-motion';
import {
  ArrowUpRight,
  Film,
  FolderKanban,
  Home,
  Moon,
  Palette,
  Send,
  Sun,
  User,
} from 'lucide-react';
import { COLOR_PRESETS, useTheme } from './ThemeProvider';
import { cn } from '@/lib/utils';

const NAV_LINKS = [
  { href: '/', label: 'Home', icon: Home },
  { href: '/portfolio', label: 'Work', icon: FolderKanban },
  { href: '/reels', label: 'Reels', icon: Film },
  { href: '/about', label: 'About', icon: User },
  { href: '/contact', label: 'Contact', icon: Send },
];

interface NavbarProps {
  name?: string;
}

export function Navbar({ name = 'Momin bin Khurram' }: NavbarProps) {
  const pathname = usePathname();
  const { theme, preset, toggleTheme, cyclePreset } = useTheme();
  const [scrolled, setScrolled] = useState(false);
  const [pop, setPop] = useState(false);

  const activePreset = COLOR_PRESETS.find((p) => p.id === preset) ?? COLOR_PRESETS[0];

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleCycleColor = () => {
    cyclePreset();
    setPop(true);
    setTimeout(() => setPop(false), 320);
  };

  return (
    <>
      {/* TOP GLASSY PILL HEADER — Desktop full nav / Mobile compact native app bar */}
      <header className="pointer-events-none fixed inset-x-0 top-0 z-[100] px-3 pt-2.5 sm:px-6 sm:pt-4">
        <div
          className={cn(
            'pointer-events-auto mx-auto flex h-14 max-w-6xl items-center justify-between gap-3 rounded-full border px-3.5 backdrop-blur-2xl transition-all duration-300 md:h-16 md:px-6',
            scrolled
              ? 'border-[#C6FF00]/35 bg-[#090B10]/94 shadow-[0_18px_50px_rgba(0,0,0,0.6),0_0_28px_var(--accent-soft)]'
              : 'border-[#F5F4EF]/14 bg-[#121620]/82 shadow-[0_12px_36px_rgba(0,0,0,0.38)]'
          )}
        >
          <Link
            href="/"
            className="group flex shrink-0 items-center gap-2.5 font-display text-sm font-semibold tracking-tight text-[#F5F4EF]"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-full border border-[#F5F4EF]/15 bg-[#090B10] font-editorial text-lg tracking-wider text-[#C6FF00] transition-colors group-hover:border-[#C6FF00]">
              M
            </span>
            <span className="whitespace-nowrap text-xs uppercase tracking-[0.12em] sm:text-sm">
              <span className="md:hidden">Momin</span>
              <span className="hidden md:inline">{name}</span>
            </span>
          </Link>

          {/* Desktop Center Nav Links */}
          <nav className="hidden items-center gap-6 lg:flex" aria-label="Main navigation">
            {NAV_LINKS.map((link) => {
              const active =
                link.href === '/' ? pathname === '/' : pathname.startsWith(link.href);

              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={cn(
                    'relative whitespace-nowrap font-ui text-xs font-medium uppercase tracking-[0.16em] transition-colors',
                    active ? 'text-[#C6FF00]' : 'text-[#9CA3AF] hover:text-[#F5F4EF]'
                  )}
                >
                  {link.label}
                  {active && (
                    <motion.span
                      layoutId="nav-underline"
                      className="absolute -bottom-1.5 left-0 right-0 h-[2px] rounded-full bg-[#C6FF00]"
                    />
                  )}
                </Link>
              );
            })}
          </nav>

          {/* Right Quick Actions (App-clean on mobile!) */}
          <div className="flex items-center gap-2">
            <motion.button
              type="button"
              onClick={handleCycleColor}
              animate={pop ? { scale: [1, 1.14, 1] } : { scale: 1 }}
              transition={{ duration: 0.28 }}
              whileTap={{ scale: 0.9 }}
              aria-label="Click to change website color"
              title="Not feeling the colors? Change'em"
              className="inline-flex h-9 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border border-[#F5F4EF]/15 bg-[#090B10]/65 px-3 font-ui text-[11px] font-medium text-[#F5F4EF] transition-all hover:border-[#C6FF00] hover:text-[#C6FF00] md:gap-2 md:px-3.5"
            >
              <span
                className="h-3 w-3 rounded-full border border-white/30"
                style={{
                  background: `linear-gradient(135deg, ${activePreset.primary}, ${activePreset.secondary})`,
                }}
              />
              <Palette className="h-3.5 w-3.5 text-[#C6FF00]" />
              <span className="hidden lg:inline">Not feeling the colors? Change&apos;em</span>
              <span className="hidden sm:inline lg:hidden">Change&apos;em</span>
            </motion.button>

            <button
              type="button"
              onClick={toggleTheme}
              aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#F5F4EF]/15 bg-[#090B10]/65 text-[#F5F4EF] transition-all hover:scale-105 hover:border-[#C6FF00] hover:text-[#C6FF00]"
            >
              {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>

            <Link
              href="/contact"
              className="hidden shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full bg-[#C6FF00] px-4 py-2 font-ui text-xs font-bold uppercase tracking-[0.12em] text-[#090B10] shadow-[0_0_20px_var(--accent-glow)] transition-all hover:-translate-y-0.5 md:inline-flex"
            >
              Let&apos;s Talk
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </header>

      {/* NATIVE MOBILE APP BOTTOM TAB DOCK (< 1024px / lg:hidden) */}
      <nav
        aria-label="Mobile app navigation"
        className="pointer-events-none fixed inset-x-0 bottom-0 z-[100] px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] lg:hidden"
      >
        <div className="pointer-events-auto mx-auto grid max-w-md grid-cols-5 items-center gap-1 rounded-full border border-[#F5F4EF]/15 bg-[#090B10]/88 p-1.5 shadow-[0_20px_50px_rgba(0,0,0,0.75),0_0_28px_var(--accent-soft)] backdrop-blur-2xl">
          {NAV_LINKS.map((link) => {
            const Icon = link.icon;
            const active =
              link.href === '/' ? pathname === '/' : pathname.startsWith(link.href);

            return (
              <Link
                key={link.href}
                href={link.href}
                style={active ? { color: 'var(--accent-ink)' } : undefined}
                className={cn(
                  'relative flex flex-col items-center justify-center gap-0.5 rounded-full py-2 text-[10px] font-medium transition-colors',
                  active ? 'font-bold' : 'text-[#9CA3AF] hover:text-[#F5F4EF]'
                )}
              >
                {active && (
                  <motion.span
                    layoutId="mobile-tab-pill"
                    transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                    className="absolute inset-0 rounded-full bg-[#C6FF00] shadow-[0_0_18px_var(--accent-glow)]"
                  />
                )}
                <Icon className="relative z-10 h-4 w-4" />
                <span className="relative z-10 font-ui tracking-wide">{link.label}</span>
              </Link>
            );
          })}
        </div>
      </nav>
    </>
  );
}
