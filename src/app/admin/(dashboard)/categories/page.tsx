import { requireAdminUser } from '@/lib/supabase/server';
import { CategoriesManager } from '@/components/admin/CategoriesManager';
import type { PortfolioCategory, PortfolioSubcategory } from '@/lib/types';

export const dynamic = 'force-dynamic';

export default async function AdminCategoriesPage() {
  const { supabase } = await requireAdminUser();
  if (!supabase) return null;

  const [catRes, subRes, projRes] = await Promise.all([
    supabase.from('categories').select('*').order('sort_order', { ascending: true }),
    supabase.from('subcategories').select('*').order('sort_order', { ascending: true }),
    supabase.from('projects').select('id, category_id, subcategory_id'),
  ]);

  const rawProjects = projRes.data ?? [];
  const rawSubs = (subRes.data ?? []) as PortfolioSubcategory[];
  const categories = ((catRes.data ?? []) as PortfolioCategory[]).map((cat) => ({
    ...cat,
    project_count: rawProjects.filter((p) => p.category_id === cat.id).length,
    subcategories: rawSubs
      .filter((s) => s.category_id === cat.id)
      .map((s) => ({
        ...s,
        project_count: rawProjects.filter((p) => p.subcategory_id === s.id).length,
      })),
  }));

  return (
    <div className="mx-auto max-w-6xl">
      <CategoriesManager initialCategories={categories} />
    </div>
  );
}
