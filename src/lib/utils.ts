import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);
}

export function formatBytes(bytes: number): string {
  if (!bytes || bytes <= 0) return '0 B';
  const units = ['B', 'KB', 'MB', 'GB'];
  const index = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), units.length - 1);
  const size = bytes / Math.pow(1024, index);
  return `${size.toFixed(index === 0 ? 0 : 1)} ${units[index]}`;
}

export function formatRelativeDate(dateInput?: string | null): string {
  if (!dateInput) return 'Recently';
  const date = new Date(dateInput);
  if (Number.isNaN(date.getTime())) return 'Recently';
  const diffMs = Date.now() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  if (diffMins < 1) return 'Just now';
  if (diffMins < 60) return `${diffMins}m ago`;
  const diffHours = Math.floor(diffMins / 60);
  if (diffHours < 24) return `${diffHours}h ago`;
  const diffDays = Math.floor(diffHours / 24);
  if (diffDays < 30) return `${diffDays}d ago`;
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

export function getEmbedVideoUrl(rawUrl: string): { isEmbed: boolean; src: string } {
  const trimmed = rawUrl.trim();
  if (!trimmed) return { isEmbed: false, src: '' };

  try {
    const parsed = new URL(trimmed);
    const host = parsed.hostname.replace(/^www\./, '');

    if (host === 'youtube.com' || host === 'm.youtube.com') {
      const id = parsed.searchParams.get('v');
      if (id) {
        return { isEmbed: true, src: `https://www.youtube.com/embed/${encodeURIComponent(id)}` };
      }
      if (parsed.pathname.startsWith('/shorts/')) {
        const shortId = parsed.pathname.split('/shorts/')[1]?.split('/')[0];
        if (shortId) {
          return { isEmbed: true, src: `https://www.youtube.com/embed/${encodeURIComponent(shortId)}` };
        }
      }
      if (parsed.pathname.startsWith('/embed/')) {
        return { isEmbed: true, src: trimmed };
      }
    }

    if (host === 'youtu.be') {
      const id = parsed.pathname.replace('/', '').split('/')[0];
      if (id) {
        return { isEmbed: true, src: `https://www.youtube.com/embed/${encodeURIComponent(id)}` };
      }
    }

    if (host === 'vimeo.com') {
      const id = parsed.pathname.replace('/', '').split('/')[0];
      if (/^\d+$/.test(id)) {
        return { isEmbed: true, src: `https://player.vimeo.com/video/${id}` };
      }
    }

    if (host === 'player.vimeo.com') {
      return { isEmbed: true, src: trimmed };
    }

    if (host === 'instagram.com' || host === 'm.instagram.com') {
      const match = parsed.pathname.match(/^\/(reel|reels|p)\/([A-Za-z0-9_-]+)/);
      if (match && match[2]) {
        return {
          isEmbed: true,
          src: `https://www.instagram.com/reel/${encodeURIComponent(match[2])}/embed/`,
        };
      }
    }
  } catch {
    return { isEmbed: false, src: trimmed };
  }

  return { isEmbed: false, src: trimmed };
}

export function isValidSafeUrl(url: string | null | undefined): boolean {
  if (!url) return false;
  if (url.startsWith('/') && !url.startsWith('//')) return true;
  try {
    const parsed = new URL(url);
    return ['http:', 'https:', 'mailto:', 'tel:'].includes(parsed.protocol);
  } catch {
    return false;
  }
}

export function getStatusBadgeClasses(status: string): string {
  switch (status) {
    case 'published':
      return 'bg-[#B7F36B]/15 text-[#B7F36B] border-[#B7F36B]/30';
    case 'draft':
      return 'bg-amber-400/10 text-amber-300 border-amber-400/25';
    case 'unpublished':
      return 'bg-[#A3A7B0]/10 text-[#A3A7B0] border-[#A3A7B0]/25';
    default:
      return 'bg-white/5 text-[#A3A7B0] border-white/10';
  }
}
