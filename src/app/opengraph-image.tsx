import { ImageResponse } from 'next/og';

export const alt = 'Momin bin Khurram — Graphic Designer & Visual Creative';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          backgroundColor: '#090B10',
          color: '#F5F4EF',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: '72px 80px',
          fontFamily: 'sans-serif',
          border: '12px solid #121620',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ fontSize: 22, letterSpacing: '0.2em', color: '#C6FF00', textTransform: 'uppercase' }}>
            Graphic Designer &amp; Visual Creative
          </div>
          <div style={{ fontSize: 20, color: '#A3A7B0' }}>Lahore, Pakistan</div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          <div style={{ fontSize: 78, fontWeight: 700, lineHeight: 0.96, letterSpacing: '-0.03em' }}>
            DESIGNING IDEAS INTO
          </div>
          <div style={{ fontSize: 78, fontWeight: 700, lineHeight: 0.96, letterSpacing: '-0.03em', color: '#C6FF00' }}>
            VISUAL EXPERIENCES.
          </div>
        </div>

        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            borderTop: '1px solid rgba(245,244,239,0.16)',
            paddingTop: 28,
          }}
        >
          <div style={{ fontSize: 28, fontWeight: 600 }}>Momin bin Khurram</div>
          <div style={{ fontSize: 20, color: '#A3A7B0' }}>
            Social Media · Motion · UI/UX · Brand Identity
          </div>
        </div>
      </div>
    ),
    { ...size }
  );
}
