import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Momin bin Khurram — Graphic Designer & Visual Creative',
    short_name: 'Momin',
    description:
      'Portfolio app of Momin bin Khurram — Social Media Design, Motion Reels, Brand Identity & UI/UX.',
    start_url: '/',
    display: 'standalone',
    background_color: '#090B10',
    theme_color: '#090B10',
    icons: [
      {
        src: '/opengraph-image',
        sizes: '1200x630',
        type: 'image/png',
      },
    ],
  };
}
