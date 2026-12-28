'use client';

import { useState } from 'react';
import { LayoutGrid, Columns3, ArrowUpRight, Film } from 'lucide-react';
import type { PortfolioProject } from '@/lib/types';
import { ProjectLightbox } from './ProjectLightbox';
import { cn } from '@/lib/utils';

interface ProjectGalleryClientProps {
  projects: PortfolioProject[];
  initialLayout?: 'grid' | 'masonry';
  emptyTitle?: string;
  emptySubtitle?: string;
}

/**
 * Smart non-cropping portfolio gallery:
 * - Default `masonry`: preserves EVERY design's exact natural aspect ratio (1:1 square, 4:5 portrait, 16:9 wide) with ZERO cropping!
 * - `grid`: uniform 4:3 cards using `object-contain` over a subtle dark/light frame so no design edge or text is ever cut off.
 */
export function ProjectGalleryClient({
  projects,
  initialLayout = 'masonry',
  emptyTitle = 'Still working on it',
  emptySubtitle = 'Fresh work for this collection is coming soon — check back shortly.',
}: ProjectGalleryClientProps) {
  const [layout, setLayout] = useState<'grid' | 'masonry'>(initialLayout);
  const [selectedProject, setSelectedProject] = useState<PortfolioProject | null>(null);

  if (projects.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-[#F5F4EF]/15 bg-[#121620]/40 px-6 py-20 text-center">
        <p className="font-display text-xl font-semibold text-[#F5F4EF]">{emptyTitle}</p>
        <p className="mx-auto mt-2 max-w-md text-sm text-[#9CA3AF]">{emptySubtitle}</p>
      </div>
    );
  }

  return (
    <div>
      {/* Layout Toggle */}
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4 border-b border-[#F5F4EF]/10 pb-4">
        <p className="text-xs uppercase tracking-[0.2em] text-[#9CA3AF]">
          Showing <span className="text-[#F5F4EF]">{projects.length}</span>{' '}
          {projects.length === 1 ? 'project' : 'projects'}
          <span className="ml-2 hidden text-[10px] text-[#9CA3AF]/70 sm:inline">
            · Full uncropped sizes
          </span>
        </p>

        <div className="inline-flex items-center rounded-full border border-[#F5F4EF]/12 bg-[#121620] p-1">
          <button
            type="button"
            onClick={() => setLayout('masonry')}
            className={cn(
              'inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 font-ui text-[11px] font-medium uppercase tracking-[0.14em] transition-colors',
              layout === 'masonry'
                ? 'bg-[#C6FF00] font-bold text-[#090B10]'
                : 'text-[#9CA3AF] hover:text-[#F5F4EF]'
            )}
          >
            <Columns3 className="h-3.5 w-3.5" />
            Original Size
          </button>
          <button
            type="button"
            onClick={() => setLayout('grid')}
            className={cn(
              'inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 font-ui text-[11px] font-medium uppercase tracking-[0.14em] transition-colors',
              layout === 'grid'
                ? 'bg-[#C6FF00] font-bold text-[#090B10]'
                : 'text-[#9CA3AF] hover:text-[#F5F4EF]'
            )}
          >
            <LayoutGrid className="h-3.5 w-3.5" />
            Grid
          </button>
        </div>
      </div>

      {/* Gallery: Original-Ratio Masonry OR Non-Cropping Grid */}
      <div
        className={cn(
          layout === 'grid'
            ? 'grid gap-6 sm:grid-cols-2 lg:grid-cols-3'
            : 'columns-1 gap-6 sm:columns-2 lg:columns-3'
        )}
      >
        {projects.map((project) => {
          const hasVideo = project.media?.some((m) => m.media_type === 'video');

          return (
            <button
              key={project.id}
              type="button"
              onClick={() => setSelectedProject(project)}
              className={cn(
                'group block w-full break-inside-avoid overflow-hidden rounded-2xl border border-[#F5F4EF]/10 bg-[#121620] text-left transition-all duration-300 hover:-translate-y-1 hover:border-[#C6FF00]/60 hover:shadow-[0_18px_45px_rgba(0,0,0,0.45)]',
                layout === 'masonry' && 'mb-6'
              )}
            >
              <div
                className={cn(
                  'relative overflow-hidden bg-[#0D1017]',
                  layout === 'grid'
                    ? 'flex aspect-[4/3] items-center justify-center p-2'
                    : 'w-full'
                )}
              >
                {project.cover_image_url ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={project.cover_image_url}
                    alt={project.cover_alt || project.title}
                    loading="lazy"
                    decoding="async"
                    className={cn(
                      'transition-transform duration-700 ease-out group-hover:scale-[1.03]',
                      layout === 'grid'
                        ? 'max-h-full max-w-full rounded-lg object-contain'
                        : 'block h-auto w-full object-contain'
                    )}
                  />
                ) : (
                  <div className="flex aspect-[4/3] w-full items-center justify-center text-xs uppercase tracking-[0.2em] text-[#9CA3AF]">
                    Still working on it
                  </div>
                )}

                {hasVideo && (
                  <span className="absolute left-3 top-3 inline-flex items-center gap-1 rounded-full border border-[#F5F4EF]/15 bg-[#090B10]/85 px-2.5 py-1 text-[10px] font-medium uppercase tracking-[0.14em] text-[#C6FF00] backdrop-blur-md">
                    <Film className="h-3 w-3" />
                    Video
                  </span>
                )}

                <span className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full border border-[#F5F4EF]/15 bg-[#090B10]/85 text-[#F5F4EF] opacity-0 backdrop-blur-md transition-all duration-300 group-hover:border-[#C6FF00] group-hover:text-[#C6FF00] group-hover:opacity-100">
                  <ArrowUpRight className="h-4 w-4" />
                </span>
              </div>

              <div className="p-5">
                <div className="flex items-center justify-between gap-2 text-[10px] uppercase tracking-[0.18em] text-[#9CA3AF]">
                  <span className="truncate font-ui text-[#C6FF00]">
                    {project.subcategory?.name || project.category?.name || 'Project'}
                  </span>
                  {project.project_date && <span className="shrink-0">{project.project_date}</span>}
                </div>
                <h3 className="mt-2 font-display text-lg font-bold leading-snug text-[#F5F4EF] transition-colors group-hover:text-[#C6FF00]">
                  {project.title}
                </h3>
                {project.short_description && (
                  <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-[#9CA3AF]">
                    {project.short_description}
                  </p>
                )}
              </div>
            </button>
          );
        })}
      </div>

      <ProjectLightbox
        project={selectedProject}
        onClose={() => setSelectedProject(null)}
      />
    </div>
  );
}
