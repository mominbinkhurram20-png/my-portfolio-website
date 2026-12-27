'use client';

import { useState } from 'react';
import { ArrowUpRight, Film } from 'lucide-react';
import type { PortfolioProject } from '@/lib/types';
import { SmartMedia } from './MediaRenderer';
import { ProjectLightbox } from './ProjectLightbox';
import { cn } from '@/lib/utils';

export function FeaturedProjectsGrid({ projects }: { projects: PortfolioProject[] }) {
  const [active, setActive] = useState<PortfolioProject | null>(null);

  if (projects.length === 0) return null;

  return (
    <>
      <div className="grid gap-6 md:grid-cols-12">
        {projects.map((project, idx) => {
          const isWide = idx === 0 || (projects.length >= 4 && idx === 3);
          const hasVideo = project.media?.some((m) => m.media_type === 'video');

          return (
            <button
              key={project.id}
              type="button"
              onClick={() => setActive(project)}
              className={cn(
                'group relative overflow-hidden rounded-md border border-[#F5F4EF]/10 bg-[#121620] text-left transition-all duration-500 hover:border-[#C6FF00]/55',
                isWide ? 'md:col-span-7' : 'md:col-span-5'
              )}
            >
              <div
                className={cn(
                  'relative overflow-hidden bg-[#0D0F13]',
                  isWide ? 'aspect-[16/10]' : 'aspect-[4/3] md:aspect-[5/4]'
                )}
              >
                <SmartMedia
                  src={project.cover_image_url}
                  alt={project.cover_alt || project.title}
                  className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#090B10]/90 via-[#090B10]/15 to-transparent" />

                <span className="absolute left-5 top-5 font-editorial text-2xl leading-none tracking-wider text-[#F5F4EF]/85">
                  {String(idx + 1).padStart(2, '0')}
                </span>

                {hasVideo && (
                  <span className="absolute right-16 top-5 inline-flex items-center gap-1 rounded-full border border-[#F5F4EF]/15 bg-[#090B10]/85 px-2.5 py-1 text-[10px] font-medium uppercase tracking-[0.14em] text-[#C6FF00] backdrop-blur-md">
                    <Film className="h-3 w-3" />
                    Motion
                  </span>
                )}

                <span className="absolute right-5 top-5 flex h-9 w-9 items-center justify-center rounded-full border border-[#F5F4EF]/20 bg-[#090B10]/80 text-[#F5F4EF] backdrop-blur-md transition-all duration-300 group-hover:border-[#C6FF00] group-hover:bg-[#C6FF00] group-hover:text-[#090B10]">
                  <ArrowUpRight className="h-4 w-4" />
                </span>

                <div className="absolute inset-x-0 bottom-0 p-5 md:p-6">
                  <p className="text-[11px] uppercase tracking-[0.2em] text-[#C6FF00]">
                    {project.subcategory?.name || project.category?.name || 'Featured Work'}
                  </p>
                  <h3 className="mt-1.5 font-display text-xl font-semibold text-[#F5F4EF] md:text-2xl">
                    {project.title}
                  </h3>
                  {project.short_description && (
                    <p className="mt-1.5 line-clamp-2 max-w-xl text-xs leading-relaxed text-[#A3A7B0] md:text-sm">
                      {project.short_description}
                    </p>
                  )}
                </div>
              </div>
            </button>
          );
        })}
      </div>

      <ProjectLightbox project={active} onClose={() => setActive(null)} />
    </>
  );
}
