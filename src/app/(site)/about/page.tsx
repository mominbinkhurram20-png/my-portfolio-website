import Link from 'next/link';
import type { Metadata } from 'next';
import { ArrowRight, GraduationCap, MapPin, Briefcase } from 'lucide-react';
import { getPublicSiteData } from '@/lib/data';
import { AvailabilityBadge } from '@/components/AvailabilityBadge';
import { PageEntrance, Reveal } from '@/components/EditorialMotion';
import { SmartMedia } from '@/components/MediaRenderer';
import { HorizontalTimeline } from '@/components/HorizontalTimeline';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'About',
  description:
    'Learn about Momin bin Khurram — Graphic Designer & Visual Creative based in Lahore, Pakistan with 4+ years of experience.',
};

export default async function AboutPage() {
  const { profile, experience, education, skills } = await getPublicSiteData();

  return (
    <PageEntrance className="mx-auto max-w-7xl px-6 pb-24 pt-24 md:px-10 md:pt-28">
      {/* Intro Hero */}
      <div className="grid gap-12 border-b border-[#F5F4EF]/12 pb-16 lg:grid-cols-12 lg:items-center">
        <div className="lg:col-span-7">
          <div className="flex flex-wrap items-center gap-4">
            <span className="font-display text-xs uppercase tracking-[0.22em] text-[#C6FF00]">
              About the Designer
            </span>
            {profile.show_availability && (
              <AvailabilityBadge
                status={profile.availability_status}
                text={profile.availability_text}
              />
            )}
          </div>

          <h1 className="mt-5 font-display text-4xl font-bold tracking-tight text-[#F5F4EF] sm:text-5xl md:text-6xl">
            {profile.full_name}
          </h1>
          <p className="mt-2 font-display text-lg text-[#A3A7B0]">
            {profile.professional_title} — <span className="text-[#F5F4EF]">{profile.location}</span>
          </p>

          <p className="mt-7 whitespace-pre-line text-base leading-relaxed text-[#A3A7B0] md:text-lg">
            {profile.about_content}
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-4">
            <Link
              href="/portfolio"
              className="inline-flex items-center gap-2 rounded-full bg-[#C6FF00] px-6 py-3 font-display text-xs font-semibold uppercase tracking-[0.15em] text-[#090B10] transition-colors hover:bg-[#D4FF3D]"
            >
              Explore Work
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/contact"
              className="inline-flex items-center gap-2 rounded-full border border-[#F5F4EF]/18 px-6 py-3 font-display text-xs font-medium uppercase tracking-[0.15em] text-[#F5F4EF] transition-colors hover:border-[#C6FF00] hover:text-[#C6FF00]"
            >
              Contact Me
            </Link>
          </div>
        </div>

        <div className="lg:col-span-5">
          {profile.profile_image_url ? (
            <div className="aspect-[4/5] overflow-hidden rounded-lg border border-[#F5F4EF]/12 bg-[#121620]">
              <SmartMedia
                src={profile.profile_image_url}
                alt={profile.full_name}
                className="h-full w-full object-cover"
              />
            </div>
          ) : (
            <div className="flex flex-col gap-8 rounded-2xl border border-[#F5F4EF]/12 bg-[#121620] p-8 md:p-10">
              <div className="flex items-center justify-between text-xs uppercase tracking-[0.2em] text-[#A3A7B0]">
                <span>Studio Profile</span>
                <span style={{ color: 'var(--accent-text)' }} className="font-bold">PK</span>
              </div>
              <div>
                <p
                  style={{ color: 'var(--accent-text)' }}
                  className="font-editorial text-7xl leading-none sm:text-8xl"
                >
                  {profile.experience_years}
                </p>
                <p className="mt-3 font-display text-xl font-medium text-[#F5F4EF]">
                  Social Media, Branding, Motion &amp; UI/UX
                </p>
                <p className="mt-3 flex items-center gap-2 text-xs text-[#A3A7B0]">
                  <MapPin className="h-3.5 w-3.5 text-[#C6FF00]" />
                  {profile.location}
                </p>
              </div>
              <div className="grid grid-cols-2 gap-3 border-t border-[#F5F4EF]/10 pt-5 text-xs">
                <div className="rounded-xl border border-[#F5F4EF]/10 bg-[#090B10]/40 px-3.5 py-2.5">
                  <p className="font-ui text-[10px] uppercase tracking-[0.14em] text-[#A3A7B0]">Primary Focus</p>
                  <p className="mt-1 font-medium text-[#F5F4EF]">Social Campaigns</p>
                </div>
                <div className="rounded-xl border border-[#F5F4EF]/10 bg-[#090B10]/40 px-3.5 py-2.5">
                  <p className="font-ui text-[10px] uppercase tracking-[0.14em] text-[#A3A7B0]">Workflow</p>
                  <p className="mt-1 font-medium text-[#F5F4EF]">Ps · Ai · Figma · CapCut</p>
                </div>
              </div>
              <div className="border-t border-[#F5F4EF]/10 pt-4 text-[11px] uppercase tracking-[0.16em] text-[#A3A7B0]">
                Creative Studio · Lahore, Pakistan
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Design Philosophy */}
      <Reveal className="border-b border-[#F5F4EF]/12 py-16 md:py-20">
        <div className="grid gap-8 md:grid-cols-12">
          <div className="md:col-span-4">
            <p className="font-display text-xs uppercase tracking-[0.22em] text-[#C6FF00]">
              Design Philosophy
            </p>
          </div>
          <div className="md:col-span-8">
            <blockquote className="font-display text-2xl font-medium leading-snug tracking-tight text-[#F5F4EF] sm:text-3xl md:text-4xl">
              &ldquo;{profile.design_philosophy}&rdquo;
            </blockquote>
          </div>
        </div>
      </Reveal>

      {/* Work Experience Timeline */}
      <Reveal className="border-b border-[#F5F4EF]/12 py-16 md:py-20">
        <div className="mb-10 flex items-center gap-3">
          <Briefcase className="h-5 w-5 text-[#C6FF00]" />
          <h2 className="font-display text-3xl font-semibold tracking-tight text-[#F5F4EF]">
            Work Experience
          </h2>
        </div>

        <HorizontalTimeline entries={experience} />
      </Reveal>

      {/* Skills + Education */}
      <div className="grid gap-14 pt-16 lg:grid-cols-12">
        <Reveal className="lg:col-span-7">
          <p className="font-display text-xs uppercase tracking-[0.22em] text-[#C6FF00]">
            Technical Skills
          </p>
          <h2 className="mt-2 font-display text-3xl font-semibold tracking-tight text-[#F5F4EF]">
            Software & Disciplines
          </h2>

          <div className="mt-8 grid gap-5 sm:grid-cols-2">
            {skills.map((skill) => (
              <div
                key={skill.id}
                className="rounded-md border border-[#F5F4EF]/10 bg-[#121620] p-5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-display text-base font-medium text-[#F5F4EF]">
                    {skill.name}
                  </span>
                  <span className="rounded-full border border-[#C6FF00]/30 bg-[#C6FF00]/10 px-2.5 py-0.5 text-[10px] font-medium uppercase tracking-[0.12em] text-[#C6FF00]">
                    {skill.proficiency}
                  </span>
                </div>
                <p className="mt-1 text-xs text-[#A3A7B0]">{skill.category}</p>
                <div className="mt-4 h-1.5 w-full overflow-hidden rounded-full bg-[#090B10]">
                  <div
                    className="h-full rounded-full bg-[#C6FF00]"
                    style={{ width: `${Math.min(100, Math.max(10, skill.proficiency_score))}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </Reveal>

        <Reveal delay={0.08} className="lg:col-span-5">
          <div className="flex items-center gap-2.5">
            <GraduationCap className="h-5 w-5 text-[#C6FF00]" />
            <p className="font-display text-xs uppercase tracking-[0.22em] text-[#C6FF00]">
              Education
            </p>
          </div>
          <h2 className="mt-2 font-display text-3xl font-semibold tracking-tight text-[#F5F4EF]">
            Academic Foundation
          </h2>

          <div className="mt-8 space-y-5">
            {education.map((edu) => (
              <div
                key={edu.id}
                className="rounded-md border border-[#F5F4EF]/10 bg-[#121620] p-6"
              >
                <p className="text-xs uppercase tracking-[0.16em] text-[#C6FF00]">
                  {edu.period_label}
                </p>
                <h3 className="mt-2 font-display text-xl font-semibold text-[#F5F4EF]">
                  {edu.degree}
                </h3>
                <p className="mt-1 text-sm font-medium text-[#F5F4EF]/85">
                  {edu.institution}
                </p>
                {edu.description && (
                  <p className="mt-3 text-sm leading-relaxed text-[#A3A7B0]">
                    {edu.description}
                  </p>
                )}
              </div>
            ))}
          </div>
        </Reveal>
      </div>
    </PageEntrance>
  );
}
