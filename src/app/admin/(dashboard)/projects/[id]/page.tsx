import { notFound } from 'next/navigation';
import { requireAdminUser } from '@/lib/supabase/server';
import { ProjectEditor } from '@/components/admin/ProjectEditor';
import type {
  PortfolioCategory,
  PortfolioProject,
  PortfolioSubcategory,
  ProjectMedia,
} from '@/lib/types';

export const dynamic = 'force-dynamic';

export default async function EditProjectPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const { supabase } = await requireAdminUser();
  if (!supabase) return null;

  const [projRes, mediaRes, catRes, subRes] = await Promise.all([
    supabase.from('projects').select('*').eq('id', id).maybeSingle(),
    supabase
      .from('project_media')
      .select('*')
      .eq('project_id', id)
      .order('sort_order', { ascending: true }),
    supabase.from('categories').select('*').order('sort_order', { ascending: true }),
    supabase.from('subcategories').select('*').order('sort_order', { ascending: true }),
  ]);

  if (!projRes.data) notFound();

  const project: PortfolioProject = {
    ...(projRes.data as PortfolioProject),
    media: (mediaRes.data ?? []) as ProjectMedia[],
  };

  return (
    <div className="mx-auto max-w-6xl">
      <ProjectEditor
        project={project}
        categories={(catRes.data ?? []) as PortfolioCategory[]}
        subcategories={(subRes.data ?? []) as PortfolioSubcategory[]}
      />
    </div>
  );
}
