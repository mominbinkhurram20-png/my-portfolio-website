import { requireAdminUser } from '@/lib/supabase/server';
import { ProjectsManager } from '@/components/admin/ProjectsManager';
import type { PortfolioCategory, PortfolioProject, PortfolioSubcategory } from '@/lib/types';

export const dynamic = 'force-dynamic';

export default async function AdminProjectsPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  const { status } = await searchParams;
  const { supabase } = await requireAdminUser();
  if (!supabase) return null;

  const [projRes, catRes, subRes] = await Promise.all([
    supabase.from('projects').select('*').order('sort_order', { ascending: true }),
    supabase.from('categories').select('*').order('sort_order', { ascending: true }),
    supabase.from('subcategories').select('*').order('sort_order', { ascending: true }),
  ]);

  const categories = (catRes.data ?? []) as PortfolioCategory[];
  const subcategories = (subRes.data ?? []) as PortfolioSubcategory[];
  const projects = ((projRes.data ?? []) as PortfolioProject[]).map((p) => ({
    ...p,
    category: categories.find((c) => c.id === p.category_id) ?? null,
    subcategory: subcategories.find((s) => s.id === p.subcategory_id) ?? null,
  }));

  return (
    <div className="mx-auto max-w-6xl">
      <ProjectsManager
        initialProjects={projects}
        categories={categories}
        initialStatusFilter={status || 'all'}
      />
    </div>
  );
}
