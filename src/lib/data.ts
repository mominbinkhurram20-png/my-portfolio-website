import {
  DEFAULT_CATEGORIES,
  DEFAULT_EDUCATION,
  DEFAULT_EXPERIENCE,
  DEFAULT_PROFILE,
  DEFAULT_PROJECTS,
  DEFAULT_SKILLS,
  DEFAULT_SOCIAL_LINKS,
} from './seed-data';
import { createServerSupabaseClient } from './supabase/server';
import type {
  EducationEntry,
  ExperienceEntry,
  PortfolioCategory,
  PortfolioProject,
  PortfolioSubcategory,
  ProfileSettings,
  ProjectMedia,
  SiteDataBundle,
  SkillEntry,
  SocialLink,
} from './types';

function hydrateCategories(
  categories: PortfolioCategory[],
  subcategories: PortfolioSubcategory[],
  projects: PortfolioProject[]
): PortfolioCategory[] {
  return categories.map((cat) => {
    const catSubs = subcategories
      .filter((sub) => sub.category_id === cat.id)
      .sort((a, b) => a.sort_order - b.sort_order)
      .map((sub) => ({
        ...sub,
        project_count: projects.filter((p) => p.subcategory_id === sub.id).length,
      }));

    const projectCount = projects.filter((p) => p.category_id === cat.id).length;

    return {
      ...cat,
      subcategories: catSubs,
      project_count: projectCount,
    };
  });
}

function hydrateProjects(
  projects: PortfolioProject[],
  categories: PortfolioCategory[],
  subcategories: PortfolioSubcategory[],
  media: ProjectMedia[]
): PortfolioProject[] {
  return projects.map((proj) => ({
    ...proj,
    category: categories.find((c) => c.id === proj.category_id) ?? null,
    subcategory: subcategories.find((s) => s.id === proj.subcategory_id) ?? null,
    media: media
      .filter((m) => m.project_id === proj.id)
      .sort((a, b) => a.sort_order - b.sort_order),
  }));
}

function getDemoBundle(): SiteDataBundle {
  const categories = DEFAULT_CATEGORIES;
  const allSubs = categories.flatMap((c) => c.subcategories ?? []);
  const allMedia = DEFAULT_PROJECTS.flatMap((p) => p.media ?? []);
  const projects = hydrateProjects(DEFAULT_PROJECTS, categories, allSubs, allMedia);

  return {
    configured: false,
    profile: DEFAULT_PROFILE,
    experience: DEFAULT_EXPERIENCE,
    education: DEFAULT_EDUCATION,
    skills: DEFAULT_SKILLS,
    socialLinks: DEFAULT_SOCIAL_LINKS,
    categories,
    projects,
  };
}

export async function getPublicSiteData(): Promise<SiteDataBundle> {
  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return getDemoBundle();
  }

  const [
    profileRes,
    expRes,
    eduRes,
    skillsRes,
    socialRes,
    catRes,
    subRes,
    projRes,
    mediaRes,
  ] = await Promise.all([
    supabase.from('profile_settings').select('*').eq('id', 1).maybeSingle(),
    supabase
      .from('experience_entries')
      .select('*')
      .eq('status', 'published')
      .order('sort_order', { ascending: true }),
    supabase
      .from('education_entries')
      .select('*')
      .eq('status', 'published')
      .order('sort_order', { ascending: true }),
    supabase
      .from('skills')
      .select('*')
      .eq('status', 'published')
      .order('sort_order', { ascending: true }),
    supabase
      .from('social_links')
      .select('*')
      .eq('is_visible', true)
      .order('sort_order', { ascending: true }),
    supabase
      .from('categories')
      .select('*')
      .eq('status', 'published')
      .eq('is_visible', true)
      .order('sort_order', { ascending: true }),
    supabase
      .from('subcategories')
      .select('*')
      .eq('status', 'published')
      .eq('is_visible', true)
      .order('sort_order', { ascending: true }),
    supabase
      .from('projects')
      .select('*')
      .eq('status', 'published')
      .order('sort_order', { ascending: true }),
    supabase.from('project_media').select('*').order('sort_order', { ascending: true }),
  ]);

  const rawCategories = (catRes.data ?? []) as PortfolioCategory[];
  const rawSubs = (subRes.data ?? []) as PortfolioSubcategory[];
  const rawProjects = (projRes.data ?? []) as PortfolioProject[];
  const rawMedia = (mediaRes.data ?? []) as ProjectMedia[];

  const categories = hydrateCategories(rawCategories, rawSubs, rawProjects);
  const projects = hydrateProjects(rawProjects, rawCategories, rawSubs, rawMedia);

  return {
    configured: true,
    profile: (profileRes.data as ProfileSettings) ?? DEFAULT_PROFILE,
    experience: (expRes.data ?? []) as ExperienceEntry[],
    education: (eduRes.data ?? []) as EducationEntry[],
    skills: (skillsRes.data ?? []) as SkillEntry[],
    socialLinks: (socialRes.data ?? []) as SocialLink[],
    categories,
    projects,
  };
}

export async function getPublicProfile(): Promise<{
  configured: boolean;
  profile: ProfileSettings;
  socialLinks: SocialLink[];
}> {
  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return {
      configured: false,
      profile: DEFAULT_PROFILE,
      socialLinks: DEFAULT_SOCIAL_LINKS,
    };
  }

  const [profileRes, socialRes] = await Promise.all([
    supabase.from('profile_settings').select('*').eq('id', 1).maybeSingle(),
    supabase
      .from('social_links')
      .select('*')
      .eq('is_visible', true)
      .order('sort_order', { ascending: true }),
  ]);

  return {
    configured: true,
    profile: (profileRes.data as ProfileSettings) ?? DEFAULT_PROFILE,
    socialLinks: (socialRes.data ?? []) as SocialLink[],
  };
}

export async function getPublicProjectBySlug(slug: string): Promise<{
  configured: boolean;
  project: PortfolioProject | null;
  related: PortfolioProject[];
}> {
  const bundle = await getPublicSiteData();
  const project = bundle.projects.find((p) => p.slug === slug) ?? null;
  if (!project) {
    return { configured: bundle.configured, project: null, related: [] };
  }

  const related = bundle.projects
    .filter((p) => p.id !== project.id && p.category_id === project.category_id)
    .slice(0, 3);

  return { configured: bundle.configured, project, related };
}
