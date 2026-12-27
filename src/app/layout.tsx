import type { Metadata, Viewport } from 'next';
import { Bebas_Neue, Plus_Jakarta_Sans, Sora, Space_Grotesk } from 'next/font/google';
import { getSiteUrl } from '@/lib/supabase/env';
import { InteractiveBackdrop } from '@/components/InteractiveFX';
import { ThemeProvider } from '@/components/ThemeProvider';
import './globals.css';

const sora = Sora({
  subsets: ['latin'],
  weight: ['500', '600', '700', '800'],
  variable: '--font-sora',
  display: 'swap',
});

const spaceGrotesk = Space_Grotesk({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-space-grotesk',
  display: 'swap',
});

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['300', '400', '500', '600', '700'],
  variable: '--font-jakarta',
  display: 'swap',
});

const bebasNeue = Bebas_Neue({
  subsets: ['latin'],
  weight: ['400'],
  variable: '--font-bebas-neue',
  display: 'swap',
});

const siteUrl = getSiteUrl();

export const viewport: Viewport = {
  themeColor: '#090B10',
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
};

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: 'Momin bin Khurram — Graphic Designer & Visual Creative',
    template: '%s | Momin bin Khurram',
  },
  description:
    'Portfolio of Momin bin Khurram — Graphic Designer & Visual Creative in Lahore, Pakistan. Explore Social Media Design, Motion Graphics, Video Editing, UI/UX, and Brand Identity work.',
  keywords: [
    'Momin bin Khurram',
    'Graphic Designer',
    'Visual Creative',
    'Social Media Design',
    'Brand Identity',
    'Motion Graphics',
    'Video Editing',
    'UI/UX Design',
    'Lahore',
    'Pakistan',
  ],
  authors: [{ name: 'Momin bin Khurram' }],
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: siteUrl,
    siteName: 'Momin bin Khurram',
    title: 'Momin bin Khurram — Graphic Designer & Visual Creative',
    description:
      'Visuals that stop the scroll. Explore interactive folders across Social Media Design, Motion Graphics, UI/UX, and Brand Identity.',
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${sora.variable} ${spaceGrotesk.variable} ${plusJakarta.variable} ${bebasNeue.variable}`}
    >
      <body className="min-h-screen bg-[#090B10] text-[#F5F4EF] antialiased selection:bg-[#C6FF00] selection:text-[#090B10]">
        <ThemeProvider>
          <InteractiveBackdrop />
          <div className="grain-overlay" aria-hidden="true" />
          <div className="relative z-10">{children}</div>
        </ThemeProvider>
      </body>
    </html>
  );
}
