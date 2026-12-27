'use client';

import { cn, getEmbedVideoUrl } from '@/lib/utils';

interface SmartMediaProps {
  src: string | null | undefined;
  alt: string;
  type?: 'image' | 'video';
  className?: string;
  aspectClass?: string;
  controls?: boolean;
  autoPlay?: boolean;
  muted?: boolean;
  loop?: boolean;
  poster?: string | null;
}

export function SmartMedia({
  src,
  alt,
  type = 'image',
  className,
  aspectClass,
  controls = true,
  autoPlay = false,
  muted = false,
  loop = false,
  poster,
}: SmartMediaProps) {
  if (!src) {
    return (
      <div
        className={cn(
          'flex items-center justify-center bg-[#191D24] text-xs uppercase tracking-[0.2em] text-[#A3A7B0]',
          aspectClass,
          className
        )}
      >
        No Visual Assigned
      </div>
    );
  }

  if (type === 'video') {
    const embed = getEmbedVideoUrl(src);
    if (embed.isEmbed) {
      return (
        <div className={cn('relative w-full overflow-hidden bg-black', aspectClass ?? 'aspect-video', className)}>
          <iframe
            src={embed.src}
            title={alt || 'Portfolio video'}
            className="h-full w-full"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
        </div>
      );
    }

    return (
      <video
        src={src}
        poster={poster || undefined}
        controls={controls}
        autoPlay={autoPlay}
        muted={muted}
        loop={loop}
        playsInline
        preload="metadata"
        className={cn('h-full w-full object-cover bg-black', aspectClass, className)}
      />
    );
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt={alt || 'Portfolio visual'}
      loading="lazy"
      decoding="async"
      className={cn('h-full w-full object-cover', aspectClass, className)}
    />
  );
}
