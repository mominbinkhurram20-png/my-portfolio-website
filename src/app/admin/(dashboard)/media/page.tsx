import { requireAdminUser } from '@/lib/supabase/server';
import { MediaLibraryClient } from '@/components/admin/MediaLibraryClient';
import type { MediaAsset } from '@/lib/types';

export const dynamic = 'force-dynamic';

export default async function AdminMediaPage() {
  const { supabase } = await requireAdminUser();
  if (!supabase) return null;

  const { data } = await supabase
    .from('media_assets')
    .select('*')
    .order('created_at', { ascending: false });

  return (
    <div className="mx-auto max-w-6xl">
      <MediaLibraryClient initialAssets={(data ?? []) as MediaAsset[]} />
    </div>
  );
}
