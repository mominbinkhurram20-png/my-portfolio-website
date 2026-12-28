import type { Metadata } from 'next';
import { ArrowUpRight, Mail, MapPin } from 'lucide-react';
import { InstagramIcon, LinkedInIcon, WhatsAppIcon } from '@/components/ToolIcon';
import { getPublicProfile } from '@/lib/data';
import { ContactForm } from '@/components/ContactForm';
import { AvailabilityBadge } from '@/components/AvailabilityBadge';
import { PageEntrance } from '@/components/EditorialMotion';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Contact',
  description:
    'Get in touch with Momin bin Khurram for social media design, brand identities, motion graphics, video editing, and UI/UX projects.',
};

export default async function ContactPage() {
  const { profile, socialLinks } = await getPublicProfile();

  return (
    <PageEntrance className="mx-auto max-w-7xl px-6 pb-24 pt-24 md:px-10 md:pt-28">
      <div className="mb-14 grid gap-6 border-b border-[#F5F4EF]/12 pb-12 lg:grid-cols-12 lg:items-end">
        <div className="lg:col-span-8">
          <p className="font-display text-xs uppercase tracking-[0.22em] text-[#C6FF00]">
            Contact
          </p>
          <h1 className="mt-3 font-display text-4xl font-bold uppercase tracking-tight text-[#F5F4EF] sm:text-5xl md:text-6xl">
            Let&apos;s Start a{' '}
            <span style={{ color: 'var(--accent-text)' }}>Project</span>.
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-[#A3A7B0]">
            Have a campaign, brand identity, motion reel, or digital experience in mind? Send a message below or connect directly.
          </p>
        </div>

        {profile.show_availability && (
          <div className="lg:col-span-4 lg:flex lg:justify-end">
            <AvailabilityBadge
              status={profile.availability_status}
              text={profile.availability_text}
            />
          </div>
        )}
      </div>

      <div className="grid gap-12 lg:grid-cols-12">
        {/* Direct Info */}
        <div className="space-y-8 lg:col-span-5">
          <div className="space-y-6 rounded-lg border border-[#F5F4EF]/10 bg-[#121620] p-7">
            <div>
              <p className="flex items-center gap-2 text-xs uppercase tracking-[0.18em] text-[#A3A7B0]">
                <Mail className="h-3.5 w-3.5 text-[#C6FF00]" />
                Email
              </p>
              <a
                href={`mailto:${profile.email}`}
                className="mt-2 block font-sans text-base font-medium text-[#F5F4EF] transition-colors hover:text-[#C6FF00]"
              >
                {profile.email}
              </a>
            </div>

            {profile.show_phone && profile.phone && (
              <div className="border-t border-[#F5F4EF]/10 pt-5">
                <p className="flex items-center gap-2 text-xs uppercase tracking-[0.18em] text-[#A3A7B0]">
                  <WhatsAppIcon className="h-3.5 w-3.5 text-[#25D366]" />
                  WhatsApp
                </p>
                <a
                  href={`https://wa.me/${profile.phone.replace(/[^0-9]/g, '')}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-2 block font-sans text-base font-medium text-[#F5F4EF] transition-colors hover:text-[#25D366]"
                >
                  {profile.phone}
                </a>
              </div>
            )}

            <div className="border-t border-[#F5F4EF]/10 pt-5">
              <p className="text-xs uppercase tracking-[0.18em] text-[#A3A7B0]">
                Social Profiles
              </p>
              <div className="mt-3 flex flex-wrap gap-2.5">
                {(() => {
                  const ig = socialLinks.find((s) =>
                    s.platform.toLowerCase().includes('instagram')
                  )?.url;
                  if (!ig || /^https?:\/\/(www\.)?instagram\.com\/?$/i.test(ig.trim())) {
                    return null;
                  }
                  return (
                    <a
                      href={ig}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 rounded-full border border-[#F5F4EF]/12 bg-[#090B10] px-4 py-2 font-sans text-xs font-medium text-[#F5F4EF] hover:border-pink-400/60 hover:text-pink-400"
                    >
                      <InstagramIcon className="h-3.5 w-3.5" />
                      Instagram
                    </a>
                  );
                })()}
                <a
                  href={
                    socialLinks.find((s) => s.platform.toLowerCase().includes('linkedin'))?.url ||
                    'https://www.linkedin.com/in/momin-bin-khurram-803808425/'
                  }
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full border border-[#F5F4EF]/12 bg-[#090B10] px-4 py-2 font-sans text-xs font-medium text-[#F5F4EF] hover:border-[#0A66C2]/70 hover:text-[#5BA8FF]"
                >
                  <LinkedInIcon className="h-3.5 w-3.5" />
                  LinkedIn
                </a>
              </div>
            </div>

            <div className="border-t border-[#F5F4EF]/10 pt-5">
              <p className="flex items-center gap-2 text-xs uppercase tracking-[0.18em] text-[#A3A7B0]">
                <MapPin className="h-3.5 w-3.5 text-[#C6FF00]" />
                Location
              </p>
              <p className="mt-2 font-display text-lg font-medium text-[#F5F4EF]">
                {profile.location}
              </p>
              <p className="mt-1 text-xs text-[#A3A7B0]">Available for remote & global collaborations.</p>
            </div>
          </div>

          {socialLinks.filter((s) => !s.platform.toLowerCase().includes('email')).length > 0 && (
            <div className="rounded-lg border border-[#F5F4EF]/10 bg-[#121620] p-7">
              <p className="font-display text-xs uppercase tracking-[0.2em] text-[#C6FF00]">
                Social Channels
              </p>
              <ul className="mt-4 divide-y divide-[#F5F4EF]/8">
                {socialLinks
                  .filter((s) => !s.platform.toLowerCase().includes('email'))
                  .map((social) => (
                  <li key={social.id}>
                    <a
                      href={social.url}
                      target={social.url.startsWith('http') ? '_blank' : undefined}
                      rel={social.url.startsWith('http') ? 'noopener noreferrer' : undefined}
                      className="group flex items-center justify-between py-3 text-sm text-[#F5F4EF] transition-colors hover:text-[#C6FF00]"
                    >
                      <span>{social.platform}</span>
                      <ArrowUpRight className="h-4 w-4 text-[#A3A7B0] transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[#C6FF00]" />
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {/* Contact Form */}
        <div className="rounded-lg border border-[#F5F4EF]/10 bg-[#121620] p-7 md:p-10 lg:col-span-7">
          <h2 className="font-display text-2xl font-semibold text-[#F5F4EF]">
            Send a Message
          </h2>
          <p className="mt-1 text-sm text-[#A3A7B0]">
            Fill in the details below and your inquiry will land directly in my inbox.
          </p>
          <div className="mt-8">
            <ContactForm />
          </div>
        </div>
      </div>
    </PageEntrance>
  );
}
