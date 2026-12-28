'use client';

import { useState } from 'react';
import Link from 'next/link';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowUpRight,
  ChevronRight,
  FolderOpen,
  HardDrive,
} from 'lucide-react';
import type { PortfolioCategory, PortfolioProject, PortfolioSubcategory } from '@/lib/types';
import { SmartMedia } from './MediaRenderer';
import { InstagramGridGallery } from './InstagramGridGallery';
import { SpotlightCard } from './InteractiveFX';

interface FolderCard3DProps {
  index: string;
  title: string;
  subtitle: string;
  badgeText: string;
  coverUrl: string | null | undefined;
  peekImages: (string | null | undefined)[];
  onClick: () => void;
}

/**
 * Tactile 3D futuristic glass folder card.
 * On hover, preview sheets literally fan up and out from inside the folder!
 */
function FolderCard3D({
  index,
  title,
  subtitle,
  badgeText,
  coverUrl,
  peekImages,
  onClick,
}: FolderCard3DProps) {
  const validPeeks = peekImages.filter(Boolean) as string[];
  const sheet1 = validPeeks[0] || coverUrl || '';
  const sheet2 = validPeeks[1] || coverUrl || '';

  return (
    <motion.button
      type="button"
      onClick={onClick}
      whileHover="hover"
      initial="rest"
      className="group relative w-full text-left focus:outline-none"
    >
      {/* Folder Top Tab */}
      <div className="relative z-10 flex items-end">
        <div className="flex h-8 items-center gap-2 rounded-t-xl border border-b-0 border-[#F5F4EF]/15 bg-[#161B28] px-4 transition-colors duration-300 group-hover:border-[#C6FF00]/60 group-hover:bg-[#1A240E]">
          <span className="h-1.5 w-1.5 rounded-full bg-[#C6FF00] shadow-[0_0_8px_#C6FF00]" />
          <span className="font-editorial text-sm tracking-widest text-[#C6FF00]">
            {index}
          </span>
        </div>
        <div className="h-px flex-1 bg-transparent" />
        <span className="mb-1.5 mr-2 font-ui text-[10px] uppercase tracking-[0.18em] text-[#9CA3AF] transition-colors group-hover:text-[#C6FF00]">
          Click to Open
        </span>
      </div>

      {/* Main Folder Body */}
      <SpotlightCard
        tilt
        className="glass-surface relative rounded-b-2xl rounded-tr-2xl border border-[#F5F4EF]/14 p-5 shadow-[0_24px_60px_rgba(0,0,0,0.55)] transition-colors duration-300 group-hover:border-[#C6FF00]/55"
      >
        {/* Inside Paper / Media Stack that Fans OUT on Hover */}
        <div className="relative mb-5 h-44 w-full">
          {/* Back Sheet Left */}
          {sheet2 && (
            <motion.div
              variants={{
                rest: { y: 14, x: -6, rotate: -3, scale: 0.92, opacity: 0.5 },
                hover: { y: -14, x: -18, rotate: -7, scale: 0.95, opacity: 0.9 },
              }}
              transition={{ type: 'spring', stiffness: 260, damping: 20 }}
              className="absolute inset-x-4 top-2 h-36 overflow-hidden rounded-lg border border-[#F5F4EF]/15 bg-[#0D1017] shadow-xl"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={sheet2} alt="" className="h-full w-full object-cover opacity-80" />
            </motion.div>
          )}

          {/* Back Sheet Right */}
          {sheet1 && (
            <motion.div
              variants={{
                rest: { y: 10, x: 6, rotate: 2, scale: 0.94, opacity: 0.65 },
                hover: { y: -16, x: 16, rotate: 6, scale: 0.96, opacity: 0.95 },
              }}
              transition={{ type: 'spring', stiffness: 260, damping: 20 }}
              className="absolute inset-x-4 top-2 h-36 overflow-hidden rounded-lg border border-[#F5F4EF]/15 bg-[#0D1017] shadow-xl"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={sheet1} alt="" className="h-full w-full object-cover opacity-90" />
            </motion.div>
          )}

          {/* Front Glass Folder Flap */}
          <motion.div
            variants={{
              rest: { y: 0, rotateX: 0 },
              hover: { y: 10, rotateX: -12 },
            }}
            style={{ transformOrigin: 'bottom center' }}
            transition={{ type: 'spring', stiffness: 260, damping: 20 }}
            className="absolute inset-x-0 bottom-0 h-36 overflow-hidden rounded-xl border border-[#F5F4EF]/18 bg-[#121620] shadow-[0_12px_30px_rgba(0,0,0,0.6)]"
          >
            <SmartMedia
              src={coverUrl}
              alt={title}
              className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110"
            />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#090B10]/85 via-[#090B10]/20 to-transparent" />

            {/* Glass reflection line */}
            <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#F5F4EF]/45 to-transparent" />

            <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between">
              <span
                style={{
                  backgroundColor: 'rgba(9,11,16,0.86)',
                  color: '#FFFFFF',
                  borderColor: 'rgba(255,255,255,0.22)',
                }}
                className="inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 font-ui text-[10px] font-medium uppercase tracking-[0.14em] backdrop-blur-md"
              >
                <FolderOpen className="h-3 w-3" style={{ color: 'var(--accent)' }} />
                {badgeText}
              </span>
              <span
                style={{
                  backgroundColor: 'rgba(9,11,16,0.88)',
                  color: '#FFFFFF',
                  borderColor: 'rgba(255,255,255,0.24)',
                }}
                className="flex h-8 w-8 items-center justify-center rounded-full border backdrop-blur-md transition-all duration-300 group-hover:scale-105"
              >
                <ArrowUpRight className="h-4 w-4" />
              </span>
            </div>
          </motion.div>
        </div>

        {/* Folder Labels */}
        <div className="relative z-20">
          <h3 className="font-display text-xl font-bold tracking-tight text-[#F5F4EF] transition-colors group-hover:text-[#C6FF00]">
            {title}
          </h3>
          {subtitle && (
            <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-[#9CA3AF]">
              {subtitle}
            </p>
          )}
        </div>
      </SpotlightCard>
    </motion.button>
  );
}

interface FolderVaultProps {
  categories: PortfolioCategory[];
  projects: PortfolioProject[];
  compactHeader?: boolean;
}

export function FolderVault({
  categories,
  projects,
}: FolderVaultProps) {
  // Motion Graphics & Reels has its own dedicated showcase & /reels landing page
  const visibleCategories = categories.filter(
    (c) => c.slug !== 'motion-graphics-video-editing'
  );

  // Promote Social Media Design so its sub-folders appear directly under its heading
  const socialCategory =
    visibleCategories.find((c) => c.slug === 'social-media-design') ?? null;
  const otherCategories = visibleCategories.filter(
    (c) => c.slug !== 'social-media-design'
  );

  const [selectedCatId, setSelectedCatId] = useState<string | null>(null);
  const [selectedSubId, setSelectedSubId] = useState<string | null>(null);

  const selectedCategory = visibleCategories.find((c) => c.id === selectedCatId) ?? null;
  const selectedSubcategory =
    selectedCategory?.subcategories?.find((s) => s.id === selectedSubId) ?? null;

  const viewLevel: 'root' | 'gallery' = selectedCategory ? 'gallery' : 'root';

  const activeProjects = selectedSubcategory
    ? projects.filter((p) => p.subcategory_id === selectedSubcategory.id)
    : selectedCategory
      ? projects.filter((p) => p.category_id === selectedCategory.id)
      : [];

  const countDesigns = (list: PortfolioProject[]) =>
    list.reduce((sum, p) => sum + ((p.media?.length ?? 0) || (p.cover_image_url ? 1 : 0)), 0);

  const activeDesignCount = countDesigns(activeProjects);

  const goBack = () => {
    setSelectedSubId(null);
    setSelectedCatId(null);
  };

  return (
    <div className="w-full">
      {/* Interactive OS-style Breadcrumb Bar */}
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#F5F4EF]/12 bg-[#121620]/80 px-5 py-3.5 backdrop-blur-xl">
        <div className="flex flex-wrap items-center gap-2 font-ui text-xs uppercase tracking-[0.16em]">
          <button
            type="button"
            onClick={goBack}
            className={`inline-flex items-center gap-2 transition-colors ${
              viewLevel === 'root' ? 'text-[#C6FF00]' : 'text-[#9CA3AF] hover:text-[#F5F4EF]'
            }`}
          >
            <HardDrive className="h-3.5 w-3.5" />
            My Creative Work
          </button>

          {selectedCategory && (
            <>
              <ChevronRight className="h-3.5 w-3.5 text-[#9CA3AF]/50" />
              <span
                className={selectedSubcategory ? 'text-[#9CA3AF]' : 'text-[#C6FF00]'}
              >
                {selectedCategory.name}
              </span>
            </>
          )}

          {selectedSubcategory && (
            <>
              <ChevronRight className="h-3.5 w-3.5 text-[#9CA3AF]/50" />
              <span className="text-[#C6FF00]">{selectedSubcategory.name}</span>
            </>
          )}
        </div>

        <div className="flex items-center gap-3">
          {viewLevel !== 'root' && (
            <button
              type="button"
              onClick={goBack}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#F5F4EF]/15 bg-[#090B10] px-3.5 py-1.5 font-ui text-[11px] font-medium uppercase tracking-[0.14em] text-[#F5F4EF] transition-colors hover:border-[#C6FF00] hover:text-[#C6FF00]"
            >
              <ArrowLeft className="h-3 w-3" />
              Back
            </button>
          )}
          <span className="hidden items-center gap-1.5 text-[11px] text-[#9CA3AF] sm:inline-flex">
            <span className="h-1.5 w-1.5 rounded-full bg-[#C6FF00]" />
            {viewLevel === 'root'
              ? `${socialCategory?.subcategories?.length ?? 0} Niche Folders`
              : `${activeDesignCount} ${activeDesignCount === 1 ? 'Design' : 'Designs'}`}
          </span>
        </div>
      </div>

      {/* Animated Level View */}
      <AnimatePresence mode="wait">
        {/* LEVEL 1: SOCIAL MEDIA DESIGN HEADING + ITS FOLDERS (+ OTHER DISCIPLINES BELOW) */}
        {viewLevel === 'root' && (
          <motion.div
            key="vault-root"
            initial={{ opacity: 0, y: 18, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -14, scale: 0.98 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            className="space-y-14"
          >
            {/* Primary Section: Social Media Design */}
            {socialCategory && (
              <div className="space-y-7">
                <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#F5F4EF]/10 pb-5">
                  <div>
                    <p
                      style={{ color: 'var(--accent-text)' }}
                      className="font-ui text-xs uppercase tracking-[0.22em]"
                    >
                      01 · Core Specialization
                    </p>
                    <h3 className="mt-2 font-display text-3xl font-bold tracking-tight text-[#F5F4EF] sm:text-4xl">
                      {socialCategory.name}
                    </h3>
                    {socialCategory.description && (
                      <p className="mt-2 max-w-2xl text-sm text-[#9CA3AF]">
                        {socialCategory.description}
                      </p>
                    )}
                  </div>
                </div>

                <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                  {(socialCategory.subcategories ?? []).map((sub: PortfolioSubcategory, idx) => {
                    const subProjs = projects.filter((p) => p.subcategory_id === sub.id);
                    const totalDesigns = countDesigns(subProjs);
                    const allUrls = subProjs.flatMap((p) => {
                      const mUrls = (p.media ?? []).map((m) => m.url).filter(Boolean);
                      return mUrls.length > 0
                        ? mUrls
                        : p.cover_image_url
                          ? [p.cover_image_url]
                          : [];
                    });
                    // Pick strictly DISTINCT images different from the front cover!
                    const seen = new Set<string>();
                    if (sub.cover_image_url) seen.add(sub.cover_image_url);
                    const distinctPeeks: string[] = [];
                    for (const u of allUrls) {
                      if (!seen.has(u)) {
                        seen.add(u);
                        distinctPeeks.push(u);
                        if (distinctPeeks.length === 2) break;
                      }
                    }

                    return (
                      <FolderCard3D
                        key={sub.id}
                        index={String(idx + 1).padStart(2, '0')}
                        title={sub.name}
                        subtitle={sub.description}
                        badgeText={`${totalDesigns} ${totalDesigns === 1 ? 'Design' : 'Designs'}`}
                        coverUrl={sub.cover_image_url}
                        peekImages={distinctPeeks}
                        onClick={() => {
                          setSelectedCatId(socialCategory.id);
                          setSelectedSubId(sub.id);
                        }}
                      />
                    );
                  })}
                </div>
              </div>
            )}

            {/* Secondary Disciplines */}
            {otherCategories.length > 0 && (
              <div className="space-y-7 border-t border-[#F5F4EF]/10 pt-10">
                <div>
                  <p className="font-ui text-xs uppercase tracking-[0.22em] text-[#9CA3AF]">
                    More Disciplines
                  </p>
                  <h3 className="mt-2 font-display text-2xl font-bold tracking-tight text-[#F5F4EF] sm:text-3xl">
                    Other Creative Folders
                  </h3>
                </div>

                <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
                  {otherCategories.map((cat, idx) => {
                    const catProjs = projects.filter((p) => p.category_id === cat.id);
                    const totalDesigns = countDesigns(catProjs);
                    return (
                      <FolderCard3D
                        key={cat.id}
                        index={String(idx + 1).padStart(2, '0')}
                        title={cat.name}
                        subtitle={cat.description}
                        badgeText={`${totalDesigns} ${totalDesigns === 1 ? 'Design' : 'Designs'}`}
                        coverUrl={cat.cover_image_url}
                        peekImages={catProjs.slice(0, 2).map((p) => p.cover_image_url)}
                        onClick={() => {
                          setSelectedCatId(cat.id);
                          setSelectedSubId(null);
                        }}
                      />
                    );
                  })}
                </div>
              </div>
            )}
          </motion.div>
        )}

        {/* LEVEL 2: HEADING + DESCRIPTION + PURE INSTAGRAM-STYLE GRID */}
        {viewLevel === 'gallery' && selectedCategory && (
          <motion.div
            key={`gal-${selectedSubcategory?.id ?? selectedCategory.id}`}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -14 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            className="space-y-7"
          >
            <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#F5F4EF]/10 pb-6">
              <div>
                <p
                  style={{ color: 'var(--accent-text)' }}
                  className="font-ui text-xs uppercase tracking-[0.22em]"
                >
                  {selectedSubcategory ? selectedCategory.name : 'Portfolio Gallery'}
                </p>
                <h3 className="mt-2 font-display text-3xl font-bold text-[#F5F4EF] sm:text-4xl">
                  {selectedSubcategory?.name ?? selectedCategory.name}
                </h3>
                {(selectedSubcategory?.description || selectedCategory.description) && (
                  <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#9CA3AF]">
                    {selectedSubcategory?.description || selectedCategory.description}
                  </p>
                )}
              </div>

              <Link
                href={
                  selectedSubcategory
                    ? `/portfolio/${selectedCategory.slug}/${selectedSubcategory.slug}`
                    : `/portfolio/${selectedCategory.slug}`
                }
                className="inline-flex items-center gap-1.5 rounded-full border border-[#F5F4EF]/15 px-4 py-2 font-ui text-[11px] uppercase tracking-[0.14em] text-[#F5F4EF] hover:border-[#C6FF00] hover:text-[#C6FF00]"
              >
                Open Full Page
                <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            <InstagramGridGallery
              projects={activeProjects}
              emptyTitle="Still working on it"
              emptySubtitle="Fresh designs for this collection are coming soon."
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
