'use client';

import { useState } from 'react';
import { LayoutGrid, Columns3, ArrowUpRight, Film } from 'lucide-react';
import type { PortfolioProject } from '@/lib/types';
import { SmartMedia } from './MediaRenderer';
import { ProjectLightbox } from './ProjectLightbox';
import { cn } from '@/lib/utils';

interface ProjectGalleryClientProps {
  projects: PortfolioProject[];
  initialLayout?: 'grid' | 'masonry';
  emptyTitle?: string;
  emptySubtitle?: string;
}

export function ProjectGalleryClient({
  projects,
  initialLayout = 'grid',
  emptyTitle = 'No published projects in this folder yet',
  emptySubtitle = 'Projects assigned and published to this category from the Admin Dashboard will appear here automatically.',
}: ProjectGalleryClientProps) {
  const [layout, setLayout] = useState<'grid' | 'masonry'>(initialLayout);
  const [selectedProject, setSelectedProject] = useState<PortfolioProject | null>(null);

  if (projects.length === 0) {
    return (
      <div className="rounded-lg border border-dashed border-[#F5F4EF]/15 bg-[#121620]/40 px-6 py-20 text-center">
        <p className="font-display text-lg font-medium text-[#F5F4EF]">{emptyTitle}</p>
        <p className="mx-auto mt-2 max-w-md text-sm text-[#A3A7B0]">{emptySubtitle}</p>
      </div>
    );
  }

  return (
    <div>
      {/* Layout Toggle */}
      <div className="mb-8 flex items-center justify-between gap-4 border-b border-[#F5F4EF]/10 pb-4">
        <p className="text-xs uppercase tracking-[0.2em] text-[#A3A7B0]">
          Showing <span className="text-[#F5F4EF]">{projects.length}</span>{' '}
          {projects.length === 1 ? 'project' : 'projects'}
        </p>

        <div className="inline-flex items-center rounded-full border border-[#F5F4EF]/12 bg-[#121620] p-1">
          <button
            type="button"
            onClick={() => setLayout('grid')}
            className={cn(
              'inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 font-display text-[11px] font-medium uppercase tracking-[0.14em] transition-colors',
              layout === 'grid'
                ? 'bg-[#C6FF00] text-[#090B10]'
                : 'text-[#A3A7B0] hover:text-[#F5F4EF]'
            )}
          >
            <LayoutGrid className="h-3.5 w-3.5" />
            Grid
          </button>
          <button
            type="button"
            onClick={() => setLayout('masonry')}
            className={cn(
              'inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 font-display text-[11px] font-medium uppercase tracking-[0.14em] transition-colors',
              layout === 'masonry'
                ? 'bg-[#C6FF00] text-[#090B10]'
                : 'text-[#A3A7B0] hover:text-[#F5F4EF]'
            )}
          >
            <Columns3 className="h-3.5 w-3.5" />
            Masonry
          </button>
        </div>
      </div>

      {/* Gallery Grid or Masonry */}
      <div
        className={cn(
          layout === 'grid'
            ? 'grid gap-6 sm:grid-cols-2 lg:grid-cols-3'
            : 'columns-1 gap-6 space-y-6 sm:columns-2 lg:columns-3'
        )}
      >
        {projects.map((project, idx) => {
          const hasVideo = project.media?.some((m) => m.media_type === 'video');
          const masonryAspect =
            layout === 'masonry'
              ? idx % 3 === 0
                ? 'aspect-[4/5]'
                : idx % 3 === 1
                  ? 'aspect-[4/3]'
                  : 'aspect-square'
              : 'aspect-[4/3]';

          return (
            <button
              key={project.id}
              type="button"
              onClick={() => setSelectedProject(project)}
              className={cn(
                'group block w-full break-inside-avoid overflow-hidden rounded-md border border-[#F5F4EF]/10 bg-[#121620] text-left transition-all duration-300 hover:border-[#C6FF00]/50',
                layout === 'masonry' && 'mb-6'
              )}
            >
              <div className={cn('relative overflow-hidden bg-[#0E1015]', masonryAspect)}>
                <SmartMedia
                  src={project.cover_image_url}
                  alt={project.cover_alt || project.title}
                  className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#090B10]/80 via-transparent to-transparent opacity-60 transition-opacity duration-300 group-hover:opacity-90" />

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
                <div className="flex items-center justify-between gap-2 text-[10px] uppercase tracking-[0.18em] text-[#A3A7B0]">
                  <span className="truncate text-[#C6FF00]">
                    {project.subcategory?.name || project.category?.name || 'Project'}
                  </span>
                  {project.project_date && <span className="shrink-0">{project.project_date}</span>}
                </div>
                <h3 className="mt-2 font-display text-lg font-medium leading-snug text-[#F5F4EF] transition-colors group-hover:text-[#C6FF00]">
                  {project.title}
                </h3>
                {project.short_description && (
                  <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-[#A3A7B0]">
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
