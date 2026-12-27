import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { ArrowLeft, ArrowUpRight, ChevronRight } from 'lucide-react';
import { getPublicProjectBySlug } from '@/lib/data';
import { SmartMedia } from '@/components/MediaRenderer';
import { PageEntrance } from '@/components/EditorialMotion';

export const dynamic = 'force-dynamic';

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const { project } = await getPublicProjectBySlug(slug);
  if (!project) return { title: 'Project Not Found' };
  return {
    title: project.title,
    description: project.short_description || project.description.slice(0, 155),
    openGraph: {
      title: project.title,
      description: project.short_description || project.description.slice(0, 155),
      images: project.cover_image_url ? [project.cover_image_url] : undefined,
    },
  };
}

export default async function ProjectDetailPage({ params }: Props) {
  const { slug } = await params;
  const { project, related } = await getPublicProjectBySlug(slug);
  if (!project) notFound();

  const mediaItems =
    project.media && project.media.length > 0
      ? project.media
      : project.cover_image_url
        ? [
            {
              id: 'cover',
              project_id: project.id,
              media_type: 'image' as const,
              url: project.cover_image_url,
              thumbnail_url: project.cover_image_url,
              alt_text: project.cover_alt || project.title,
              caption: '',
              is_external_embed: false,
              sort_order: 0,
            },
          ]
        : [];

  return (
    <PageEntrance className="mx-auto max-w-6xl px-6 pb-24 pt-10 md:px-10 md:pt-16">
      <div className="flex flex-wrap items-center gap-2 text-xs uppercase tracking-[0.16em] text-[#A3A7B0]">
        <Link href="/portfolio" className="hover:text-[#C6FF00]">
          Portfolio
        </Link>
        {project.category && (
          <>
            <ChevronRight className="h-3.5 w-3.5 opacity-50" />
            <Link
              href={`/portfolio/${project.category.slug}`}
              className="hover:text-[#C6FF00]"
            >
              {project.category.name}
            </Link>
          </>
        )}
        {project.subcategory && project.category && (
          <>
            <ChevronRight className="h-3.5 w-3.5 opacity-50" />
            <Link
              href={`/portfolio/${project.category.slug}/${project.subcategory.slug}`}
              className="hover:text-[#C6FF00]"
            >
              {project.subcategory.name}
            </Link>
          </>
        )}
      </div>

      {/* Header */}
      <div className="mt-8 border-b border-[#F5F4EF]/12 pb-10">
        <h1 className="max-w-4xl font-display text-4xl font-bold tracking-tight text-[#F5F4EF] sm:text-5xl md:text-6xl">
          {project.title}
        </h1>
        {project.short_description && (
          <p className="mt-4 max-w-2xl text-lg leading-relaxed text-[#A3A7B0]">
            {project.short_description}
          </p>
        )}

        <div className="mt-8 grid gap-6 sm:grid-cols-2 md:grid-cols-4">
          {project.client_name && (
            <div>
              <p className="text-[11px] uppercase tracking-[0.18em] text-[#A3A7B0]">
                Client / Label
              </p>
              <p className="mt-1 font-display text-sm font-medium text-[#F5F4EF]">
                {project.client_name}
              </p>
            </div>
          )}
          {project.category && (
            <div>
              <p className="text-[11px] uppercase tracking-[0.18em] text-[#A3A7B0]">
                Discipline
              </p>
              <p className="mt-1 font-display text-sm font-medium text-[#F5F4EF]">
                {project.category.name}
              </p>
            </div>
          )}
          {project.project_date && (
            <div>
              <p className="text-[11px] uppercase tracking-[0.18em] text-[#A3A7B0]">Year / Date</p>
              <p className="mt-1 font-display text-sm font-medium text-[#F5F4EF]">
                {project.project_date}
              </p>
            </div>
          )}
          {project.external_url && (
            <div>
              <p className="text-[11px] uppercase tracking-[0.18em] text-[#A3A7B0]">Live Link</p>
              <a
                href={project.external_url}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-1 inline-flex items-center gap-1 font-display text-sm font-medium text-[#C6FF00] hover:underline"
              >
                Visit Project
                <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
            </div>
          )}
        </div>
      </div>

      {/* Stacked Editorial Visual Showcase */}
      <div className="mt-12 space-y-10">
        {mediaItems.map((item, idx) => (
          <figure key={item.id} className="overflow-hidden rounded-lg border border-[#F5F4EF]/10 bg-[#121620]">
            <SmartMedia
              src={item.url}
              alt={item.alt_text || `${project.title} frame ${idx + 1}`}
              type={item.media_type}
              poster={item.thumbnail_url || project.cover_image_url}
              className={
                item.media_type === 'image'
                  ? 'max-h-[78vh] w-full bg-[#0E1015] object-contain'
                  : 'aspect-video w-full'
              }
            />
            {item.caption && (
              <figcaption className="border-t border-[#F5F4EF]/10 px-5 py-3 text-xs text-[#A3A7B0]">
                <span className="mr-3 font-editorial text-sm text-[#C6FF00]">
                  {String(idx + 1).padStart(2, '0')}
                </span>
                {item.caption}
              </figcaption>
            )}
          </figure>
        ))}
      </div>

      {/* Full Description */}
      {project.description && (
        <div className="mt-14 grid gap-8 border-t border-[#F5F4EF]/12 pt-12 md:grid-cols-12">
          <div className="md:col-span-4">
            <p className="font-display text-xs uppercase tracking-[0.22em] text-[#C6FF00]">
              Project Notes
            </p>
            {project.tags && project.tags.length > 0 && (
              <div className="mt-5 flex flex-wrap gap-2">
                {project.tags.map((tag) => (
                  <span
                    key={tag}
                    className="rounded-full border border-[#F5F4EF]/12 bg-[#121620] px-3 py-1 text-[11px] text-[#A3A7B0]"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            )}
          </div>
          <div className="md:col-span-8">
            <p className="whitespace-pre-line text-base leading-relaxed text-[#F5F4EF]/85">
              {project.description}
            </p>
          </div>
        </div>
      )}

      {/* Related Projects */}
      {related.length > 0 && (
        <div className="mt-20 border-t border-[#F5F4EF]/12 pt-12">
          <div className="mb-8 flex items-center justify-between">
            <h2 className="font-display text-2xl font-semibold text-[#F5F4EF]">
              More in {project.category?.name || 'Portfolio'}
            </h2>
            <Link
              href="/portfolio"
              className="inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.16em] text-[#C6FF00] hover:underline"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              All Folders
            </Link>
          </div>
          <div className="grid gap-6 sm:grid-cols-2 md:grid-cols-3">
            {related.map((item) => (
              <Link
                key={item.id}
                href={`/projects/${item.slug}`}
                className="group overflow-hidden rounded-md border border-[#F5F4EF]/10 bg-[#121620] transition-colors hover:border-[#C6FF00]/55"
              >
                <div className="aspect-[4/3] overflow-hidden bg-[#0E1015]">
                  <SmartMedia
                    src={item.cover_image_url}
                    alt={item.cover_alt || item.title}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                </div>
                <div className="p-4">
                  <p className="text-[10px] uppercase tracking-[0.16em] text-[#C6FF00]">
                    {item.subcategory?.name || item.category?.name}
                  </p>
                  <h3 className="mt-1 font-display text-base font-medium text-[#F5F4EF] group-hover:text-[#C6FF00]">
                    {item.title}
                  </h3>
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}
    </PageEntrance>
  );
}
