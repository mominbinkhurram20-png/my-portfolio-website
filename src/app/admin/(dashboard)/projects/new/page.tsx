import { requireAdminUser } from '@/lib/supabase/server';
import { ProjectEditor } from '@/components/admin/ProjectEditor';
import type { PortfolioCategory, PortfolioSubcategory } from '@/lib/types';

export const dynamic = 'force-dynamic';

export default async function NewProjectPage() {
  const { supabase } = await requireAdminUser();
  if (!supabase) return null;

  const [catRes, subRes] = await Promise.all([
    supabase.from('categories').select('*').order('sort_order', { ascending: true }),
    supabase.from('subcategories').select('*').order('sort_order', { ascending: true }),
  ]);

  return (
    <div className="mx-auto max-w-6xl">
      <ProjectEditor
        project={null}
        categories={(catRes.data ?? []) as PortfolioCategory[]}
        subcategories={(subRes.data ?? []) as PortfolioSubcategory[]}
      />
    </div>
  );
}
