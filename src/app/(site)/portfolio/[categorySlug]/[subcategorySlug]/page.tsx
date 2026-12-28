import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { ArrowLeft, ChevronRight } from 'lucide-react';
import { getPublicSiteData } from '@/lib/data';
import { InstagramGridGallery } from '@/components/InstagramGridGallery';
import { PageEntrance } from '@/components/EditorialMotion';

export const dynamic = 'force-dynamic';

interface Props {
  params: Promise<{ categorySlug: string; subcategorySlug: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { categorySlug, subcategorySlug } = await params;
  const { categories } = await getPublicSiteData();
  const category = categories.find((c) => c.slug === categorySlug);
  const sub = category?.subcategories?.find((s) => s.slug === subcategorySlug);
  if (!category || !sub) return { title: 'Subcategory Not Found' };
  return {
    title: `${sub.name} — ${category.name}`,
    description: sub.description || `Explore ${sub.name} design projects.`,
  };
}

export default async function SubcategoryGalleryPage({ params }: Props) {
  const { categorySlug, subcategorySlug } = await params;
  const { categories, projects } = await getPublicSiteData();

  const category = categories.find((c) => c.slug === categorySlug);
  const subcategory = category?.subcategories?.find((s) => s.slug === subcategorySlug);
  if (!category || !subcategory) notFound();

  const subProjects = projects.filter((p) => p.subcategory_id === subcategory.id);

  return (
    <PageEntrance className="mx-auto max-w-7xl px-6 pb-24 pt-10 md:px-10 md:pt-16">
      {/* Breadcrumb */}
      <div className="flex flex-wrap items-center gap-2 text-xs uppercase tracking-[0.16em] text-[#A3A7B0]">
        <Link href="/portfolio" className="hover:text-[#C6FF00]">
          Portfolio
        </Link>
        <ChevronRight className="h-3.5 w-3.5 opacity-50" />
        <Link href={`/portfolio/${category.slug}`} className="hover:text-[#C6FF00]">
          {category.name}
        </Link>
        <ChevronRight className="h-3.5 w-3.5 opacity-50" />
        <span className="text-[#C6FF00]">{subcategory.name}</span>
      </div>

      <div className="mt-8 border-b border-[#F5F4EF]/12 pb-8">
        <p className="text-xs uppercase tracking-[0.22em] text-[#C6FF00]">
          {category.name}
        </p>
        <h1 className="mt-3 font-display text-4xl font-bold tracking-tight text-[#F5F4EF] sm:text-5xl">
          {subcategory.name}
        </h1>
        {subcategory.description && (
          <p className="mt-3 max-w-2xl text-base leading-relaxed text-[#A3A7B0]">
            {subcategory.description}
          </p>
        )}
        <div className="mt-6">
          <Link
            href={`/portfolio/${category.slug}`}
            className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.16em] text-[#F5F4EF] transition-colors hover:text-[#C6FF00]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            All {category.name} Folders
          </Link>
        </div>
      </div>

      <div className="mt-10">
        <InstagramGridGallery
          projects={subProjects}
          emptyTitle="Still working on it"
          emptySubtitle="Fresh designs for this collection are coming soon."
        />
      </div>
    </PageEntrance>
  );
}
