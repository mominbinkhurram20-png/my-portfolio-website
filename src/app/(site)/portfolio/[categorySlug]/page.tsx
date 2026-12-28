import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { ArrowLeft, ArrowUpRight } from 'lucide-react';
import { getPublicSiteData } from '@/lib/data';
import { ProjectGalleryClient } from '@/components/ProjectGalleryClient';
import { SmartMedia } from '@/components/MediaRenderer';
import { PageEntrance } from '@/components/EditorialMotion';

export const dynamic = 'force-dynamic';

interface Props {
  params: Promise<{ categorySlug: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { categorySlug } = await params;
  const { categories } = await getPublicSiteData();
  const category = categories.find((c) => c.slug === categorySlug);
  if (!category) return { title: 'Category Not Found' };
  return {
    title: category.name,
    description: category.description || `Explore ${category.name} projects by Momin bin Khurram.`,
  };
}

export default async function CategoryDetailPage({ params }: Props) {
  const { categorySlug } = await params;
  const { categories, projects } = await getPublicSiteData();

  const category = categories.find((c) => c.slug === categorySlug);
  if (!category) notFound();

  const categoryProjects = projects.filter((p) => p.category_id === category.id);
  const subcategories = category.subcategories ?? [];

  return (
    <PageEntrance className="mx-auto max-w-7xl px-6 pb-24 pt-24 md:px-10 md:pt-28">
      <Link
        href="/portfolio"
        className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.18em] text-[#A3A7B0] transition-colors hover:text-[#C6FF00]"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Back to Portfolio Folders
      </Link>

      {/* Editorial Category Header */}
      <div className="mt-8 grid gap-8 border-b border-[#F5F4EF]/12 pb-12 lg:grid-cols-12 lg:items-end">
        <div className="lg:col-span-7">
          <div className="flex items-center gap-4">
            <span className="font-editorial text-5xl leading-none text-[#C6FF00] md:text-6xl">
              {category.index_label}
            </span>
            <span className="text-xs uppercase tracking-[0.2em] text-[#A3A7B0]">
              Portfolio Folder
            </span>
          </div>
          <h1 className="mt-4 font-display text-4xl font-bold uppercase tracking-tight text-[#F5F4EF] sm:text-5xl">
            {category.name}
          </h1>
          {category.description && (
            <p className="mt-4 max-w-2xl text-base leading-relaxed text-[#A3A7B0]">
              {category.description}
            </p>
          )}
        </div>

        <div className="lg:col-span-5">
          <div className="aspect-[16/10] overflow-hidden rounded-md border border-[#F5F4EF]/12 bg-[#121620]">
            <SmartMedia
              src={category.cover_image_url}
              alt={category.cover_alt || category.name}
              className="h-full w-full object-cover"
            />
          </div>
        </div>
      </div>

      {/* Subcategories if any */}
      {subcategories.length > 0 && (
        <div className="mt-12">
          <h2 className="mb-6 font-display text-xs font-semibold uppercase tracking-[0.22em] text-[#C6FF00]">
            Browse by Subcategory ({subcategories.length})
          </h2>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {subcategories.map((sub, idx) => (
              <Link
                key={sub.id}
                href={`/portfolio/${category.slug}/${sub.slug}`}
                className="group overflow-hidden rounded-md border border-[#F5F4EF]/10 bg-[#121620] transition-all hover:-translate-y-1 hover:border-[#C6FF00]/55"
              >
                <div className="relative aspect-[4/3] overflow-hidden bg-[#0E1015]">
                  <SmartMedia
                    src={sub.cover_image_url}
                    alt={sub.cover_alt || sub.name}
                    className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#090B10]/90 via-transparent to-transparent" />
                  <span className="absolute left-3 top-3 font-editorial text-xl text-[#F5F4EF]/85">
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                  <span className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full border border-[#F5F4EF]/20 bg-[#090B10]/75 text-[#F5F4EF] transition-colors group-hover:border-[#C6FF00] group-hover:bg-[#C6FF00] group-hover:text-[#090B10]">
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </span>
                </div>
                <div className="p-4">
                  <h3 className="font-display text-base font-medium text-[#F5F4EF] group-hover:text-[#C6FF00]">
                    {sub.name}
                  </h3>
                  <p className="mt-1 text-[11px] uppercase tracking-[0.14em] text-[#A3A7B0]">
                    {sub.project_count ?? 0}{' '}
                    {(sub.project_count ?? 0) === 1 ? 'Project' : 'Projects'}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* Full Gallery for this category */}
      <div className="mt-16">
        <h2 className="mb-6 font-display text-xs font-semibold uppercase tracking-[0.22em] text-[#F5F4EF]">
          All Published Work in {category.name}
        </h2>
        <ProjectGalleryClient projects={categoryProjects} />
      </div>
    </PageEntrance>
  );
}
