import type { Metadata } from 'next';
import { getPublicSiteData } from '@/lib/data';
import { FolderVault } from '@/components/FolderVault';
import { PageEntrance } from '@/components/EditorialMotion';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Portfolio Vault',
  description:
    'Interactive 3D folder-based portfolio. Open Social Media Design to explore 7 industry sub-folders, Motion Graphics & Video Editing, UI/UX Design, and Brand Identity.',
};

export default async function PortfolioPage() {
  const { categories, projects } = await getPublicSiteData();

  return (
    <PageEntrance className="mx-auto max-w-7xl px-6 pb-24 pt-12 md:px-10 md:pt-20">
      <div className="mb-12 grid gap-6 md:grid-cols-12 md:items-end">
        <div className="md:col-span-8">
          <p className="font-ui text-xs uppercase tracking-[0.22em] text-[#C6FF00]">
            My Creative Work
          </p>
          <h1 className="mt-3 font-display text-4xl font-extrabold uppercase tracking-tight text-[#F5F4EF] sm:text-5xl md:text-6xl">
            Dive into my creations.
          </h1>
        </div>
        <p className="text-sm leading-relaxed text-[#9CA3AF] md:col-span-4">
          Explore selected campaigns, visual systems, and brand identities organized by discipline.
        </p>
      </div>

      <FolderVault categories={categories} projects={projects} />
    </PageEntrance>
  );
}
