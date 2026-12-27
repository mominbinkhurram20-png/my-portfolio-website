'use client';

import { useState } from 'react';
import Link from 'next/link';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
  ArrowUpRight,
  Folder,
  FolderOpen,
  Layers,
  Minus,
  Plus,
} from 'lucide-react';
import type { PortfolioCategory, PortfolioProject } from '@/lib/types';
import { SmartMedia } from './MediaRenderer';
import { ProjectGalleryClient } from './ProjectGalleryClient';
import { cn } from '@/lib/utils';

interface PortfolioExplorerProps {
  categories: PortfolioCategory[];
  projects: PortfolioProject[];
}

export function PortfolioExplorer({ categories, projects }: PortfolioExplorerProps) {
  // Default open the first folder (Social Media Design) so visitors immediately experience the hierarchy
  const [expandedId, setExpandedId] = useState<string | null>(
    categories[0]?.id ?? null
  );

  const toggleCategory = (id: string) => {
    setExpandedId((prev) => (prev === id ? null : id));
  };

  if (categories.length === 0) {
    return (
      <div className="rounded-lg border border-dashed border-[#F5F4EF]/15 bg-[#191D24]/40 px-6 py-20 text-center">
        <p className="font-display text-xl text-[#F5F4EF]">Portfolio folders coming soon</p>
        <p className="mt-2 text-sm text-[#A3A7B0]">
          Publish categories and projects inside the Admin Dashboard to populate this archive.
        </p>
      </div>
    );
  }

  return (
    <div className="divide-y divide-[#F5F4EF]/12 border-y border-[#F5F4EF]/12">
      {categories.map((category, idx) => {
        const isOpen = expandedId === category.id;
        const subcategories = category.subcategories ?? [];
        const categoryProjects = projects.filter((p) => p.category_id === category.id);
        const indexText = category.index_label || String(idx + 1).padStart(2, '0');

        return (
          <div key={category.id} className="py-2">
            {/* Folder Header Row */}
            <button
              type="button"
              onClick={() => toggleCategory(category.id)}
              aria-expanded={isOpen}
              className="group flex w-full flex-col gap-5 py-7 text-left transition-colors md:flex-row md:items-center md:justify-between md:py-10"
            >
              <div className="flex items-start gap-5 md:items-center md:gap-8">
                <span
                  className={cn(
                    'font-editorial text-4xl leading-none tracking-wider transition-colors md:text-6xl',
                    isOpen ? 'text-[#B7F36B]' : 'text-[#A3A7B0]/50 group-hover:text-[#F5F4EF]'
                  )}
                >
                  {indexText}
                </span>

                <div>
                  <div className="flex items-center gap-3">
                    {isOpen ? (
                      <FolderOpen className="h-4 w-4 text-[#B7F36B]" />
                    ) : (
                      <Folder className="h-4 w-4 text-[#A3A7B0] group-hover:text-[#B7F36B]" />
                    )}
                    <span className="text-[11px] uppercase tracking-[0.2em] text-[#A3A7B0]">
                      {subcategories.length > 0
                        ? `${subcategories.length} Subcategories`
                        : 'Direct Gallery'}
                      {' · '}
                      {categoryProjects.length}{' '}
                      {categoryProjects.length === 1 ? 'Project' : 'Projects'}
                    </span>
                  </div>

                  <h2
                    className={cn(
                      'mt-2 font-display text-2xl font-semibold uppercase tracking-tight transition-colors sm:text-3xl md:text-4xl',
                      isOpen ? 'text-[#F5F4EF]' : 'text-[#F5F4EF]/90 group-hover:text-[#B7F36B]'
                    )}
                  >
                    {category.name}
                  </h2>

                  {category.description && (
                    <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#A3A7B0]">
                      {category.description}
                    </p>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-4 pl-14 md:pl-0">
                <div className="hidden h-20 w-32 overflow-hidden rounded-sm border border-[#F5F4EF]/10 bg-[#191D24] sm:block">
                  <SmartMedia
                    src={category.cover_image_url}
                    alt={category.cover_alt || category.name}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
                  />
                </div>
                <span
                  className={cn(
                    'flex h-11 w-11 shrink-0 items-center justify-center rounded-full border transition-all duration-300',
                    isOpen
                      ? 'border-[#B7F36B] bg-[#B7F36B] text-[#111318]'
                      : 'border-[#F5F4EF]/15 bg-[#191D24] text-[#F5F4EF] group-hover:border-[#B7F36B] group-hover:text-[#B7F36B]'
                  )}
                >
                  {isOpen ? <Minus className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
                </span>
              </div>
            </button>

            {/* Expandable Content */}
            <AnimatePresence initial={false}>
              {isOpen && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                  className="overflow-hidden"
                >
                  <div className="pb-12 pt-2">
                    {/* Subcategories Grid (e.g., Social Media Design niches) */}
                    {subcategories.length > 0 && (
                      <div className="mb-10">
                        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
                          <div className="flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-[#B7F36B]">
                            <Layers className="h-3.5 w-3.5" />
                            <span>Explore Subcategories inside {category.name}</span>
                          </div>
                          <Link
                            href={`/portfolio/${category.slug}`}
                            className="inline-flex items-center gap-1.5 font-display text-xs uppercase tracking-[0.16em] text-[#F5F4EF] transition-colors hover:text-[#B7F36B]"
                          >
                            View Full Category
                            <ArrowRight className="h-3.5 w-3.5" />
                          </Link>
                        </div>

                        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                          {subcategories.map((sub, sIdx) => (
                            <Link
                              key={sub.id}
                              href={`/portfolio/${category.slug}/${sub.slug}`}
                              className="group overflow-hidden rounded-md border border-[#F5F4EF]/10 bg-[#191D24] transition-all duration-300 hover:-translate-y-1 hover:border-[#B7F36B]/60"
                            >
                              <div className="relative aspect-[4/3] overflow-hidden bg-[#0E1015]">
                                <SmartMedia
                                  src={sub.cover_image_url}
                                  alt={sub.cover_alt || sub.name}
                                  className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                                />
                                <div className="absolute inset-0 bg-gradient-to-t from-[#111318]/90 via-[#111318]/20 to-transparent" />
                                <span className="absolute left-3 top-3 font-editorial text-xl leading-none text-[#F5F4EF]/85">
                                  {String(sIdx + 1).padStart(2, '0')}
                                </span>
                                <span className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full border border-[#F5F4EF]/20 bg-[#111318]/75 text-[#F5F4EF] backdrop-blur-md transition-colors group-hover:border-[#B7F36B] group-hover:bg-[#B7F36B] group-hover:text-[#111318]">
                                  <ArrowUpRight className="h-3.5 w-3.5" />
                                </span>
                                <span className="absolute bottom-3 left-3 rounded-full border border-[#F5F4EF]/15 bg-[#111318]/75 px-2.5 py-0.5 text-[10px] uppercase tracking-[0.14em] text-[#A3A7B0] backdrop-blur-md">
                                  {sub.project_count ?? 0}{' '}
                                  {(sub.project_count ?? 0) === 1 ? 'Work' : 'Works'}
                                </span>
                              </div>

                              <div className="p-4">
                                <h3 className="font-display text-base font-medium text-[#F5F4EF] transition-colors group-hover:text-[#B7F36B]">
                                  {sub.name}
                                </h3>
                                {sub.description && (
                                  <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-[#A3A7B0]">
                                    {sub.description}
                                  </p>
                                )}
                              </div>
                            </Link>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Direct Gallery Preview for Category without Subcategories */}
                    {subcategories.length === 0 && (
                      <div>
                        <div className="mb-6 flex items-center justify-between gap-4">
                          <span className="text-xs uppercase tracking-[0.2em] text-[#A3A7B0]">
                            Category Gallery Preview
                          </span>
                          <Link
                            href={`/portfolio/${category.slug}`}
                            className="inline-flex items-center gap-1.5 font-display text-xs uppercase tracking-[0.16em] text-[#B7F36B] hover:underline"
                          >
                            Open Dedicated Page
                            <ArrowRight className="h-3.5 w-3.5" />
                          </Link>
                        </div>
                        <ProjectGalleryClient
                          projects={categoryProjects}
                          emptyTitle={`No published projects inside ${category.name} yet`}
                        />
                      </div>
                    )}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        );
      })}
    </div>
  );
}
