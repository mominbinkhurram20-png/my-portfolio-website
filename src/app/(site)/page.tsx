import Link from 'next/link';
import { ArrowRight, ArrowUpRight, GraduationCap, Sparkles } from 'lucide-react';
import { getPublicSiteData } from '@/lib/data';
import { AvailabilityBadge } from '@/components/AvailabilityBadge';
import { FuturisticHeroVisual } from '@/components/FuturisticHeroVisual';
import { DisciplineMarquee, SpotlightCard } from '@/components/InteractiveFX';
import { FolderVault } from '@/components/FolderVault';
import { HorizontalTimeline } from '@/components/HorizontalTimeline';
import { MotionReelsShowcase } from '@/components/MotionReelsShowcase';
import { ToolCardWiggle } from '@/components/ToolCardWiggle';
import { AiToolsCard } from '@/components/AiToolsCard';
import { ClientReviews } from '@/components/ClientReviews';
import { StopScrollText } from '@/components/StopScrollText';
import { Reveal } from '@/components/EditorialMotion';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const { profile, categories, projects, experience, skills, education } =
    await getPublicSiteData();

  return (
    <div className="relative overflow-x-clip">
      {/* FUTURISTIC HERO SECTION */}
      <section className="editorial-grid relative overflow-x-clip border-b border-[#F5F4EF]/10">
        <div className="mx-auto max-w-7xl px-6 pb-20 pt-10 md:px-10 md:pb-28 md:pt-16">
          <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-8">
            {/* Left Column: Larger Phone + Fade-in Name/Bio Side-by-Side */}
            <div className="lg:col-span-7">
              <div className="flex flex-wrap items-center gap-3">
                {profile.show_availability && (
                  <AvailabilityBadge
                    status={profile.availability_status}
                    text={profile.availability_text}
                  />
                )}
                <span className="font-ui text-[11px] uppercase tracking-[0.2em] text-[#9CA3AF]">
                  {profile.location}
                </span>
              </div>

              <StopScrollText
                fullName={profile.full_name}
                experienceYears={profile.experience_years}
              />

              {/* Single-Line Crisp Action Buttons */}
              <div className="mt-9 flex flex-wrap items-center gap-4">
                <a
                  href="#portfolio-vault"
                  className="inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-full bg-[#C6FF00] px-7 py-3.5 font-ui text-xs font-bold uppercase tracking-[0.14em] text-[#090B10] shadow-[0_0_28px_var(--accent-glow)] transition-all hover:-translate-y-0.5"
                >
                  Open My Work Folders
                  <ArrowUpRight className="h-4 w-4" />
                </a>
                <Link
                  href="/contact"
                  className="inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-full border border-[#F5F4EF]/18 bg-[#121620]/70 px-7 py-3.5 font-ui text-xs font-semibold uppercase tracking-[0.14em] text-[#F5F4EF] backdrop-blur-md transition-colors hover:border-[#C6FF00] hover:text-[#C6FF00]"
                >
                  Hire Me
                </Link>
              </div>

              {/* Clean Stats Row */}
              <div className="mt-12 grid max-w-xl grid-cols-3 gap-6 border-t border-[#F5F4EF]/10 pt-7">
                <div>
                  <p className="whitespace-nowrap font-editorial text-3xl leading-none text-[#C6FF00] sm:text-4xl">
                    {profile.experience_years}
                  </p>
                  <p className="mt-1.5 font-ui text-[10px] uppercase tracking-[0.18em] text-[#9CA3AF]">
                    Experience
                  </p>
                </div>
                <div>
                  <p className="whitespace-nowrap font-editorial text-3xl leading-none text-[#F5F4EF] sm:text-4xl">
                    {skills.length}+
                  </p>
                  <p className="mt-1.5 font-ui text-[10px] uppercase tracking-[0.18em] text-[#9CA3AF]">
                    Creative Skills
                  </p>
                </div>
                <div>
                  <p
                    style={{ color: 'var(--accent-text)' }}
                    className="whitespace-nowrap font-editorial text-3xl leading-none sm:text-4xl"
                  >
                    PK
                  </p>
                  <p className="mt-1.5 font-ui text-[10px] uppercase tracking-[0.18em] text-[#9CA3AF]">
                    Global &amp; Remote
                  </p>
                </div>
              </div>
            </div>

            {/* Right Interactive 3D Floating Visual Stack */}
            <div className="lg:col-span-5">
              <FuturisticHeroVisual />
            </div>
          </div>
        </div>
      </section>

      {/* INFINITE DISCIPLINE MARQUEE */}
      <DisciplineMarquee
        items={[
          'Social Media Design',
          'Adobe Photoshop',
          'Adobe Illustrator',
          'Motion Graphics',
          'Video Editing',
          'UI/UX Design',
          'Brand Identity',
          'Visual Storytelling',
        ]}
      />

      {/* 2. HORIZONTAL LEFT-TO-RIGHT ALTERNATING EXPERIENCE TIMELINE */}
      <section className="border-b border-[#F5F4EF]/10 py-20 md:py-28">
        <div className="mx-auto max-w-7xl px-6 md:px-10">
          <Reveal>
            <div className="mb-12 flex flex-col justify-between gap-4 md:flex-row md:items-end">
              <div>
                <p className="font-ui text-xs uppercase tracking-[0.22em] text-[#C6FF00]">
                  Experience Timeline
                </p>
                <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-[#F5F4EF] sm:text-4xl md:text-5xl">
                  Where I&apos;ve Designed &amp;{' '}
                  <span style={{ color: 'var(--accent-text)' }}>Shipped</span>.
                </h2>
              </div>
              <Link
                href="/about"
                className="inline-flex shrink-0 items-center gap-2 whitespace-nowrap font-ui text-xs uppercase tracking-[0.18em] text-[#F5F4EF] transition-colors hover:text-[#C6FF00]"
              >
                Full Resume Details
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </Reveal>

          <HorizontalTimeline entries={experience} />
        </div>
      </section>

      {/* 3. CORE TOOLKIT & EDUCATION */}
      <section className="border-b border-[#F5F4EF]/10 py-20 md:py-28">
        <div className="mx-auto max-w-7xl px-6 md:px-10">
          <div className="grid gap-12 lg:grid-cols-12">
            <Reveal className="lg:col-span-8">
              <p className="font-ui text-xs uppercase tracking-[0.22em] text-[#C6FF00]">
                Creative Arsenal
              </p>
              <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-[#F5F4EF] sm:text-4xl">
                Tools &amp;{' '}
                <span style={{ color: 'var(--accent-text)' }}>Disciplines</span> I use every day.
              </h2>

              <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {skills.map((skill) => (
                  <ToolCardWiggle
                    key={skill.id}
                    name={skill.name}
                    category={skill.category}
                    proficiency={skill.proficiency}
                    proficiencyScore={skill.proficiency_score}
                  />
                ))}
              </div>

              <AiToolsCard />
            </Reveal>

            <Reveal delay={0.1} className="lg:col-span-4">
              <p className="font-ui text-xs uppercase tracking-[0.22em] text-[#00E5FF]">
                Education
              </p>
              <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-[#F5F4EF]">
                Academic{' '}
                <span style={{ color: 'var(--accent-cyan-text)' }}>Base</span>
              </h2>

              <div className="mt-8 space-y-4">
                {education.map((edu) => (
                  <SpotlightCard
                    key={edu.id}
                    glowColor="rgba(0,229,255,0.16)"
                    className="glass-surface rounded-2xl border border-[#00E5FF]/25 p-6"
                  >
                    <div className="relative z-20">
                      <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#00E5FF]/30 bg-[#00E5FF]/10 text-[#00E5FF]">
                        <GraduationCap className="h-5 w-5" />
                      </div>
                      <p className="mt-4 font-ui text-[11px] uppercase tracking-[0.16em] text-[#C6FF00]">
                        {edu.period_label}
                      </p>
                      <h3 className="mt-2 font-display text-xl font-bold text-[#F5F4EF]">
                        {edu.degree}
                      </h3>
                      <p className="mt-1 text-sm font-medium text-[#F5F4EF]/85">
                        {edu.institution}
                      </p>
                      {edu.description && (
                        <p className="mt-3 text-xs leading-relaxed text-[#9CA3AF]">
                          {edu.description}
                        </p>
                      )}
                    </div>
                  </SpotlightCard>
                ))}
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* 4. INTERACTIVE FOLDER → SUB-FOLDER → INSTAGRAM GRID VAULT */}
      <section id="portfolio-vault" className="scroll-mt-24 border-b border-[#F5F4EF]/10 py-20 md:py-28">
        <div className="mx-auto max-w-7xl px-6 md:px-10">
          <Reveal>
            <div className="mb-12 flex flex-col justify-between gap-6 md:flex-row md:items-end">
              <div>
                <p className="inline-flex items-center gap-2 font-ui text-xs uppercase tracking-[0.22em] text-[#C6FF00]">
                  <Sparkles className="h-3.5 w-3.5" />
                  My Creative Work
                </p>
                <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-[#F5F4EF] sm:text-4xl md:text-5xl">
                  Dive into my{' '}
                  <span style={{ color: 'var(--accent-text)' }}>Creations</span>.
                </h2>
                <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#9CA3AF] md:text-base">
                  Selected campaigns, visual systems, and digital craft across industries.
                </p>
              </div>
              <Link
                href="/portfolio"
                className="inline-flex shrink-0 items-center gap-2 whitespace-nowrap font-ui text-xs font-medium uppercase tracking-[0.18em] text-[#C6FF00] hover:underline"
              >
                See All Work
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </Reveal>

          <Reveal delay={0.08}>
            <FolderVault categories={categories} projects={projects} compactHeader />
          </Reveal>
        </div>
      </section>

      {/* 5. 7-COLUMN STEPPED-SCALE MOTION GRAPHICS REELS SHOWCASE */}
      <section className="isolate relative z-0 border-b border-[#F5F4EF]/10 bg-[#0C0F16]/60 py-20 md:py-28">
        <div className="mx-auto max-w-7xl px-6 md:px-10">
          <Reveal>
            <MotionReelsShowcase projects={projects} />
          </Reveal>
        </div>
      </section>

      {/* ANIMATED CLIENT REVIEWS MARQUEE (hidden automatically while placeholders) */}
      <ClientReviews />

      {/* 6. THANK YOU CLOSING SLIDE */}
      <section className="editorial-grid relative overflow-hidden py-24 md:py-36">
        <div
          className="pointer-events-none absolute left-1/2 top-1/2 h-72 w-72 -translate-x-1/2 -translate-y-1/2 rounded-full blur-[130px] sm:h-96 sm:w-96"
          style={{ background: 'var(--accent-soft)' }}
        />
        <div className="relative z-10 mx-auto max-w-5xl px-6 text-center md:px-10">
          <Reveal>
            <p
              style={{ color: 'var(--accent-text)' }}
              className="font-ui text-xs font-semibold uppercase tracking-[0.3em]"
            >
              End of Showcase
            </p>
            <h2
              style={{
                color: 'var(--text-primary)',
                fontFamily: '"Coolvetica", var(--font-display), sans-serif',
              }}
              className="mt-4 text-[clamp(3.6rem,10vw,8.4rem)] font-normal leading-[0.94] tracking-[0.01em]"
            >
              Thank{' '}
              <span
                style={{
                  color: 'var(--accent-text)',
                  textShadow: '0 0 36px var(--accent-glow)',
                }}
              >
                You
              </span>
            </h2>
            <p
              style={{ color: 'var(--text-secondary)' }}
              className="mx-auto mt-5 max-w-xl text-sm leading-relaxed sm:text-lg"
            >
              For taking the time to scroll through my work. Have a bold idea or brand ready to stand out? Scroll down and let&apos;s talk.
            </p>
            <div
              className="mx-auto mt-8 h-px w-24 rounded-full"
              style={{ background: 'var(--accent)' }}
            />
          </Reveal>
        </div>
      </section>
    </div>
  );
}
