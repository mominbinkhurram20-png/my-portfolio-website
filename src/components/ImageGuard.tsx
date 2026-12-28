'use client';

import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ShieldCheck } from 'lucide-react';

/**
 * Studio-grade client-side media protection for public portfolio pages.
 * - Blocks right-click ("Save image as...") on all images, videos & protected shields.
 * - Blocks dragging artwork to desktop / new tabs.
 * - Blocks Ctrl/Cmd+S casual page-save shortcut outside text fields.
 * - Shows a crisp, subtle copyright toast whenever triggered.
 * Note: Mounted in `(site)/layout.tsx` only so `/admin` remains unrestricted.
 */
export function ImageGuard() {
  const [showNotice, setShowNotice] = useState(false);

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined;

    const triggerNotice = () => {
      setShowNotice(true);
      if (timer) clearTimeout(timer);
      timer = setTimeout(() => setShowNotice(false), 2000);
    };

    const isProtectedTarget = (target: EventTarget | null) => {
      if (!(target instanceof Element)) return false;
      return Boolean(
        target.closest('img, video, picture, [data-protected-media="true"]')
      );
    };

    const onContextMenu = (e: MouseEvent) => {
      if (isProtectedTarget(e.target)) {
        e.preventDefault();
        triggerNotice();
      }
    };

    const onDragStart = (e: DragEvent) => {
      if (isProtectedTarget(e.target)) {
        e.preventDefault();
        triggerNotice();
      }
    };

    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const inInput =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.isContentEditable);
      if (inInput) return;

      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') {
        e.preventDefault();
        triggerNotice();
      }
    };

    document.addEventListener('contextmenu', onContextMenu);
    document.addEventListener('dragstart', onDragStart);
    document.addEventListener('keydown', onKeyDown);

    return () => {
      if (timer) clearTimeout(timer);
      document.removeEventListener('contextmenu', onContextMenu);
      document.removeEventListener('dragstart', onDragStart);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, []);

  return (
    <AnimatePresence>
      {showNotice && (
        <motion.div
          key="artwork-protected-toast"
          initial={{ opacity: 0, y: 18, scale: 0.94 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 14, scale: 0.95 }}
          transition={{ duration: 0.22 }}
          role="status"
          aria-live="polite"
          style={{
            backgroundColor: 'rgba(9,11,16,0.92)',
            borderColor: 'var(--accent)',
            color: '#F5F4EF',
            boxShadow: '0 16px 40px rgba(0,0,0,0.45), 0 0 24px var(--accent-soft)',
          }}
          className="pointer-events-none fixed bottom-24 left-1/2 z-[300] flex -translate-x-1/2 items-center gap-2 whitespace-nowrap rounded-full border px-4 py-2 font-ui text-xs font-medium tracking-wide backdrop-blur-xl lg:bottom-8"
        >
          <ShieldCheck className="h-4 w-4 shrink-0" style={{ color: 'var(--accent)' }} />
          Artwork protected · © Momin bin Khurram
        </motion.div>
      )}
    </AnimatePresence>
  );
}
