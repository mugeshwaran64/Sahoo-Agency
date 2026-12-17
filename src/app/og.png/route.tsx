import { ImageResponse } from 'next/og';

export const dynamic = 'force-static';

// Default social share image (1200x630). Replace per page from /admin -> SEO.
export function GET() {
  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', padding: 72, background: '#B50A14', color: '#fff', fontFamily: 'sans-serif' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 18, fontSize: 34, fontWeight: 800, letterSpacing: 2 }}>SAHOO VENTURES</div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          <div style={{ fontSize: 78, fontWeight: 800, lineHeight: 1.05, letterSpacing: -2 }}>We build brands people can&apos;t ignore.</div>
          <div style={{ fontSize: 30, opacity: 0.85 }}>Shopify stores · Brand identity · Apps · Ads — Bengaluru, working worldwide</div>
        </div>
      </div>
    ),
    { width: 1200, height: 630 },
  );
}
