import type { ReactNode } from 'react';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { Preloader } from '@/components/Preloader';
import { ImageGuard } from '@/components/ImageGuard';
import { getPublicProfile } from '@/lib/data';

export const dynamic = 'force-dynamic';

export default async function SiteLayout({ children }: { children: ReactNode }) {
  const { profile, socialLinks } = await getPublicProfile();

  return (
    <div className="flex min-h-screen flex-col bg-transparent text-[#F5F4EF] pb-20 lg:pb-0">
      <Preloader />
      <ImageGuard />
      <Navbar name={profile.full_name} />
      <main className="flex-1 pt-20 md:pt-24">{children}</main>
      <Footer profile={profile} socialLinks={socialLinks} />
    </div>
  );
}
