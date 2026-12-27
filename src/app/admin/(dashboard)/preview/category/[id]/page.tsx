import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, Eye } from 'lucide-react';
import { requireAdminUser } from '@/lib/supabase/server';
import { SmartMedia } from '@/components/MediaRenderer';
import type { PortfolioCategory, PortfolioSubcategory } from '@/lib/types';
import { cn, getStatusBadgeClasses } from '@/lib/utils';

export const dynamic = 'force-dynamic';

export default async function AdminCategoryPreviewPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const { supabase } = await requireAdminUser();
  if (!supabase) return null;

  const [catRes, subRes] = await Promise.all([
    supabase.from('categories').select('*').eq('id', id).maybeSingle(),
    supabase
      .from('subcategories')
      .select('*')
      .eq('category_id', id)
      .order('sort_order', { ascending: true }),
  ]);

  if (!catRes.data) notFound();
  const category = catRes.data as PortfolioCategory;
  const subs = (subRes.data ?? []) as PortfolioSubcategory[];

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-lg border border-amber-400/30 bg-amber-400/10 px-5 py-3 text-xs text-amber-200">
        <span className="inline-flex items-center gap-2 font-medium">
          <Eye className="h-4 w-4" />
          Private Category Preview
        </span>
        <div className="flex items-center gap-3">
          <span
            className={cn(
              'rounded-full border px-2 py-0.5 uppercase tracking-[0.12em]',
              getStatusBadgeClasses(category.status)
            )}
          >
            {category.status}
          </span>
          <Link href="/admin/categories" className="underline hover:text-white">
            Back to Categories
          </Link>
        </div>
      </div>

      <div className="rounded-xl border border-[#F5F4EF]/12 bg-[#111318] p-6 md:p-10">
        <Link
          href="/admin/categories"
          className="inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.16em] text-[#A3A7B0] hover:text-[#B7F36B]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Categories Manager
        </Link>

        <div className="mt-6 grid gap-6 md:grid-cols-12 md:items-center">
          <div className="md:col-span-7">
            <span className="font-editorial text-5xl text-[#B7F36B]">{category.index_label}</span>
            <h1 className="mt-2 font-display text-4xl font-bold uppercase">{category.name}</h1>
            <p className="mt-3 text-sm text-[#A3A7B0]">{category.description}</p>
          </div>
          <div className="md:col-span-5">
            <div className="aspect-[16/10] overflow-hidden rounded-md border border-[#F5F4EF]/10">
              <SmartMedia
                src={category.cover_image_url}
                alt={category.cover_alt || category.name}
                className="h-full w-full object-cover"
              />
            </div>
          </div>
        </div>

        {subs.length > 0 && (
          <div className="mt-10 grid gap-4 sm:grid-cols-2 md:grid-cols-3">
            {subs.map((sub) => (
              <div
                key={sub.id}
                className="overflow-hidden rounded-md border border-[#F5F4EF]/10 bg-[#191D24]"
              >
                <div className="aspect-[4/3]">
                  <SmartMedia
                    src={sub.cover_image_url}
                    alt={sub.cover_alt || sub.name}
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="p-3">
                  <p className="font-display text-sm font-medium">{sub.name}</p>
                  <span
                    className={cn(
                      'mt-1 inline-block rounded-full border px-2 py-0.5 text-[10px] uppercase',
                      getStatusBadgeClasses(sub.status)
                    )}
                  >
                    {sub.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
