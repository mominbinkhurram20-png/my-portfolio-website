import Link from 'next/link';
import { ArrowUpRight, Mail, MapPin } from 'lucide-react';
import { InstagramIcon, LinkedInIcon, WhatsAppIcon } from './ToolIcon';
import type { ProfileSettings, SocialLink } from '@/lib/types';

interface FooterProps {
  profile: ProfileSettings;
  socialLinks: SocialLink[];
}

export function Footer({ profile, socialLinks }: FooterProps) {
  const year = new Date().getFullYear();

  const whatsappDigits = (profile.phone || '+923218460150').replace(/[^0-9]/g, '');
  const whatsappUrl = `https://wa.me/${whatsappDigits}`;

  const rawInsta = socialLinks.find((s) =>
    s.platform.toLowerCase().includes('instagram')
  )?.url;
  const hasRealInstagram = Boolean(
    rawInsta && !/^https?:\/\/(www\.)?instagram\.com\/?$/i.test(rawInsta.trim())
  );
  const instagramLink = rawInsta || '';
  const linkedinLink =
    socialLinks.find((s) => s.platform.toLowerCase().includes('linkedin'))?.url ||
    'https://www.linkedin.com/in/momin-bin-khurram-803808425/';

  return (
    <footer className="border-t border-[#F5F4EF]/10 bg-[#090B10]/92 backdrop-blur-md">
      <div className="mx-auto max-w-7xl px-6 py-16 md:px-10 md:py-24">
        <div className="grid gap-12 border-b border-[#F5F4EF]/10 pb-14 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <p className="font-ui text-xs uppercase tracking-[0.22em] text-[#C6FF00]">
              Get in Touch
            </p>
            <h2 className="mt-4 font-display text-3xl font-bold leading-[1.08] tracking-tight text-[#F5F4EF] sm:text-4xl md:text-5xl">
              Let&apos;s create something{' '}
              <span style={{ color: 'var(--accent-text)' }}>Unforgettable</span>{' '}
              together.
            </h2>

            {/* Direct Contact Channels — Clean Plus Jakarta Sans Font */}
            <div className="mt-8 grid gap-3 sm:grid-cols-2">
              <a
                href={`mailto:${profile.email}`}
                className="group flex items-center justify-between gap-3 rounded-xl border border-[#F5F4EF]/12 bg-[#121620] px-4 py-3.5 transition-colors hover:border-[#C6FF00]/60"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#C6FF00]/12 text-[#C6FF00]">
                    <Mail className="h-4 w-4" />
                  </span>
                  <div className="min-w-0">
                    <p className="font-ui text-[10px] uppercase tracking-[0.16em] text-[#9CA3AF]">
                      Email
                    </p>
                    <p className="truncate font-sans text-sm font-medium text-[#F5F4EF]">
                      {profile.email}
                    </p>
                  </div>
                </div>
                <ArrowUpRight className="h-4 w-4 shrink-0 text-[#9CA3AF] group-hover:text-[#C6FF00]" />
              </a>

              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex items-center justify-between gap-3 rounded-xl border border-[#F5F4EF]/12 bg-[#121620] px-4 py-3.5 transition-colors hover:border-[#25D366]/60"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#25D366]/15 text-[#25D366]">
                    <WhatsAppIcon className="h-4 w-4" />
                  </span>
                  <div className="min-w-0">
                    <p className="font-ui text-[10px] uppercase tracking-[0.16em] text-[#9CA3AF]">
                      WhatsApp
                    </p>
                    <p className="truncate font-sans text-sm font-medium text-[#F5F4EF]">
                      {profile.phone || '+92 321 846 0150'}
                    </p>
                  </div>
                </div>
                <ArrowUpRight className="h-4 w-4 shrink-0 text-[#9CA3AF] group-hover:text-[#25D366]" />
              </a>

              {hasRealInstagram && (
                <a
                  href={instagramLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex items-center justify-between gap-3 rounded-xl border border-[#F5F4EF]/12 bg-[#121620] px-4 py-3.5 transition-colors hover:border-pink-400/60"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-pink-500/15 text-pink-400">
                      <InstagramIcon className="h-4 w-4" />
                    </span>
                    <div className="min-w-0">
                      <p className="font-ui text-[10px] uppercase tracking-[0.16em] text-[#9CA3AF]">
                        Instagram
                      </p>
                      <p className="truncate font-sans text-sm font-medium text-[#F5F4EF]">
                        Follow Creative Feed
                      </p>
                    </div>
                  </div>
                  <ArrowUpRight className="h-4 w-4 shrink-0 text-[#9CA3AF] group-hover:text-pink-400" />
                </a>
              )}

              <a
                href={linkedinLink}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex items-center justify-between gap-3 rounded-xl border border-[#F5F4EF]/12 bg-[#121620] px-4 py-3.5 transition-colors hover:border-[#0A66C2]/70"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#0A66C2]/20 text-[#5BA8FF]">
                    <LinkedInIcon className="h-4 w-4" />
                  </span>
                  <div className="min-w-0">
                    <p className="font-ui text-[10px] uppercase tracking-[0.16em] text-[#9CA3AF]">
                      LinkedIn
                    </p>
                    <p className="truncate font-sans text-sm font-medium text-[#F5F4EF]">
                      Connect Professionally
                    </p>
                  </div>
                </div>
                <ArrowUpRight className="h-4 w-4 shrink-0 text-[#9CA3AF] group-hover:text-[#5BA8FF]" />
              </a>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-8 lg:col-span-5 lg:justify-items-end">
            <div>
              <h3 className="font-ui text-[11px] font-semibold uppercase tracking-[0.2em] text-[#9CA3AF]">
                Navigation
              </h3>
              <ul className="mt-4 space-y-3 font-sans text-sm">
                {[
                  { label: 'Home', href: '/' },
                  { label: 'Portfolio Vault', href: '/portfolio' },
                  { label: 'About', href: '/about' },
                  { label: 'Contact', href: '/contact' },
                ].map((item) => (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      className="text-[#F5F4EF]/85 transition-colors hover:text-[#C6FF00]"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className="font-ui text-[11px] font-semibold uppercase tracking-[0.2em] text-[#9CA3AF]">
                Location
              </h3>
              <p className="mt-4 flex items-start gap-2 font-sans text-sm text-[#F5F4EF]/85">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#C6FF00]" />
                <span>{profile.location}</span>
              </p>
              <Link
                href="/contact"
                className="mt-5 inline-flex items-center gap-1.5 rounded-full bg-[#C6FF00] px-4 py-2 font-ui text-[11px] font-bold uppercase tracking-[0.12em] text-[#090B10] hover:bg-[#D4FF3D]"
              >
                Send Message
                <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </div>

        <div className="mt-8 flex flex-col items-start justify-between gap-4 font-sans text-xs text-[#9CA3AF] sm:flex-row sm:items-center">
          <p>
            © {year} {profile.full_name}. All rights reserved.
          </p>
          <div className="flex items-center gap-6">
            <span>Graphic Designer &amp; Visual Creative</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
