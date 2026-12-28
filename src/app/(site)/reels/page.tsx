import Link from 'next/link';
import type { Metadata } from 'next';
import { ArrowLeft, Film } from 'lucide-react';
import { getPublicSiteData } from '@/lib/data';
import { ReelsGalleryClient } from '@/components/ReelsGalleryClient';
import { PageEntrance } from '@/components/EditorialMotion';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Motion Graphics & Reels',
  description:
    'Explore vertical animated reels, promo edits, kinetic typography, and short-form motion graphics by Momin bin Khurram.',
};

export default async function ReelsPage() {
  const { projects } = await getPublicSiteData();

  return (
    <PageEntrance className="mx-auto max-w-7xl px-6 pb-24 pt-24 md:px-10 md:pt-28">
      <Link
        href="/"
        className="inline-flex items-center gap-2 font-ui text-xs uppercase tracking-[0.18em] text-[#9CA3AF] transition-colors hover:text-[#C6FF00]"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Back Home
      </Link>

      <div className="mb-12 mt-6 border-b border-[#F5F4EF]/10 pb-10">
        <p className="inline-flex items-center gap-2 font-ui text-xs uppercase tracking-[0.22em] text-[#C6FF00]">
          <Film className="h-3.5 w-3.5" />
          Motion Graphics &amp; Video Editing
        </p>
        <h1 className="mt-3 font-display text-4xl font-extrabold uppercase tracking-tight text-[#F5F4EF] sm:text-5xl md:text-6xl">
          Reels in Motion.
        </h1>
        <p className="mt-4 max-w-2xl text-base leading-relaxed text-[#9CA3AF]">
          Short-form animated reels, promotional cuts, and kinetic visual stories crafted for Instagram, TikTok, and digital campaigns.
        </p>
      </div>

      <ReelsGalleryClient projects={projects} />
    </PageEntrance>
  );
}
