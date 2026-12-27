import { requireAdminUser } from '@/lib/supabase/server';
import { DEFAULT_PROFILE } from '@/lib/seed-data';
import { ProfileManager } from '@/components/admin/ProfileManager';
import type {
  EducationEntry,
  ExperienceEntry,
  ProfileSettings,
  SkillEntry,
  SocialLink,
} from '@/lib/types';

export const dynamic = 'force-dynamic';

export default async function AdminProfilePage() {
  const { supabase } = await requireAdminUser();
  if (!supabase) return null;

  const [profileRes, expRes, eduRes, skillRes, socialRes] = await Promise.all([
    supabase.from('profile_settings').select('*').eq('id', 1).maybeSingle(),
    supabase.from('experience_entries').select('*').order('sort_order', { ascending: true }),
    supabase.from('education_entries').select('*').order('sort_order', { ascending: true }),
    supabase.from('skills').select('*').order('sort_order', { ascending: true }),
    supabase.from('social_links').select('*').order('sort_order', { ascending: true }),
  ]);

  return (
    <div className="mx-auto max-w-5xl">
      <ProfileManager
        profile={(profileRes.data as ProfileSettings) ?? DEFAULT_PROFILE}
        experience={(expRes.data ?? []) as ExperienceEntry[]}
        education={(eduRes.data ?? []) as EducationEntry[]}
        skills={(skillRes.data ?? []) as SkillEntry[]}
        socialLinks={(socialRes.data ?? []) as SocialLink[]}
      />
    </div>
  );
}
