import type { MetadataRoute } from 'next';
import { getPublicSiteData } from '@/lib/data';
import { getSiteUrl } from '@/lib/supabase/env';

export const dynamic = 'force-dynamic';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const siteUrl = getSiteUrl();
  const { categories, projects } = await getPublicSiteData();

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${siteUrl}/`, changeFrequency: 'weekly', priority: 1 },
    { url: `${siteUrl}/portfolio`, changeFrequency: 'weekly', priority: 0.9 },
    { url: `${siteUrl}/about`, changeFrequency: 'monthly', priority: 0.8 },
    { url: `${siteUrl}/contact`, changeFrequency: 'monthly', priority: 0.8 },
  ];

  const categoryRoutes: MetadataRoute.Sitemap = categories.flatMap((cat) => [
    {
      url: `${siteUrl}/portfolio/${cat.slug}`,
      changeFrequency: 'weekly' as const,
      priority: 0.8,
    },
    ...(cat.subcategories ?? []).map((sub) => ({
      url: `${siteUrl}/portfolio/${cat.slug}/${sub.slug}`,
      changeFrequency: 'weekly' as const,
      priority: 0.7,
    })),
  ]);

  const projectRoutes: MetadataRoute.Sitemap = projects.map((proj) => ({
    url: `${siteUrl}/projects/${proj.slug}`,
    changeFrequency: 'monthly' as const,
    priority: 0.7,
  }));

  return [...staticRoutes, ...categoryRoutes, ...projectRoutes];
}
