import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, Eye } from 'lucide-react';
import { requireAdminUser } from '@/lib/supabase/server';
import { SmartMedia } from '@/components/MediaRenderer';
import type { PortfolioProject, ProjectMedia } from '@/lib/types';
import { cn, getStatusBadgeClasses } from '@/lib/utils';

export const dynamic = 'force-dynamic';

export default async function AdminProjectPreviewPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const { supabase } = await requireAdminUser();
  if (!supabase) return null;

  const [projRes, mediaRes] = await Promise.all([
    supabase.from('projects').select('*').eq('id', id).maybeSingle(),
    supabase
      .from('project_media')
      .select('*')
      .eq('project_id', id)
      .order('sort_order', { ascending: true }),
  ]);

  if (!projRes.data) notFound();
  const project = projRes.data as PortfolioProject;
  const media = (mediaRes.data ?? []) as ProjectMedia[];

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-lg border border-amber-400/30 bg-amber-400/10 px-5 py-3 text-xs text-amber-200">
        <span className="inline-flex items-center gap-2 font-medium">
          <Eye className="h-4 w-4" />
          Private Admin Preview — Visitors cannot see drafts or unpublished entries.
        </span>
        <div className="flex items-center gap-3">
          <span
            className={cn(
              'rounded-full border px-2 py-0.5 uppercase tracking-[0.12em]',
              getStatusBadgeClasses(project.status)
            )}
          >
            {project.status}
          </span>
          <Link href={`/admin/projects/${project.id}`} className="underline hover:text-white">
            Back to Editor
          </Link>
        </div>
      </div>

      <div className="rounded-xl border border-[#F5F4EF]/12 bg-[#111318] p-6 md:p-10">
        <Link
          href="/admin/projects"
          className="inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.16em] text-[#A3A7B0] hover:text-[#B7F36B]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Projects Manager
        </Link>

        <h1 className="mt-6 font-display text-4xl font-bold text-[#F5F4EF]">
          {project.title}
        </h1>
        {project.short_description && (
          <p className="mt-3 text-lg text-[#A3A7B0]">{project.short_description}</p>
        )}

        <div className="mt-8 space-y-6">
          {media.length > 0 ? (
            media.map((item) => (
              <figure key={item.id} className="overflow-hidden rounded-lg border border-[#F5F4EF]/10 bg-[#191D24]">
                <SmartMedia
                  src={item.url}
                  alt={item.alt_text || project.title}
                  type={item.media_type}
                  className={item.media_type === 'image' ? 'max-h-[70vh] w-full object-contain bg-black' : 'aspect-video w-full'}
                />
                {item.caption && (
                  <figcaption className="px-4 py-2 text-xs text-[#A3A7B0]">
                    {item.caption}
                  </figcaption>
                )}
              </figure>
            ))
          ) : project.cover_image_url ? (
            <SmartMedia
              src={project.cover_image_url}
              alt={project.cover_alt || project.title}
              className="aspect-[16/10] w-full rounded-lg object-cover"
            />
          ) : null}
        </div>

        {project.description && (
          <p className="mt-8 whitespace-pre-line text-sm leading-relaxed text-[#F5F4EF]/85">
            {project.description}
          </p>
        )}
      </div>
    </div>
  );
}
