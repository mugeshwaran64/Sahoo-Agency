import type { Metadata, Viewport } from 'next';
import Script from 'next/script';
import './fonts.css';
import { getSettings } from '@/lib/data';

export async function generateMetadata(): Promise<Metadata> {
  const s = await getSettings();
  return {
    metadataBase: new URL(s.site_url),
    title: { default: s.default_title, template: `%s | ${s.brand_name}` },
    description: s.default_description,
    applicationName: s.brand_name,
    authors: [{ name: s.brand_name }],
    keywords: ['Shopify developer India', 'Shopify agency Bengaluru', 'Shopify Plus experts', 'WooCommerce development', 'D2C brand agency', 'ecommerce website development', 'React Native app development', 'brand identity design', 'performance marketing agency'],
    alternates: { canonical: '/' },
    icons: s.favicon_url ? { icon: s.favicon_url, apple: s.favicon_url } : { icon: '/icon.svg' },
    robots: { index: true, follow: true, googleBot: { index: true, follow: true, 'max-image-preview': 'large', 'max-snippet': -1 } },
    verification: {
      ...(s.gsc_verification ? { google: s.gsc_verification } : {}),
      other: {
        ...(s.bing_verification ? { 'msvalidate.01': s.bing_verification } : {}),
        ...(s.fb_domain_verification ? { 'facebook-domain-verification': s.fb_domain_verification } : {}),
      },
    },
    formatDetection: { telephone: false },
  };
}

export const viewport: Viewport = { themeColor: '#B50A14', width: 'device-width', initialScale: 1 };

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const s = await getSettings();
  const org = {
    '@context': 'https://schema.org',
    '@type': 'ProfessionalService',
    name: s.brand_name,
    url: s.site_url,
    logo: s.logo_url ? new URL(s.logo_url, s.site_url).toString() : `${s.site_url}/icon.svg`,
    image: s.og_image ? new URL(s.og_image, s.site_url).toString() : `${s.site_url}/og.png`,
    description: s.default_description,
    email: s.email,
    telephone: `+${s.whatsapp.replace(/\D/g, '')}`,
    '@id': `${s.site_url}/#business`,
    address: {
      '@type': 'PostalAddress', ...(s.address ? { streetAddress: s.address.replace(/,?\s*Bengaluru.*$/i, '') } : {}),
      addressLocality: 'Bengaluru', addressRegion: 'Karnataka', postalCode: s.address?.match(/\b\d{6}\b/)?.[0] || '560103', addressCountry: 'IN',
    },
    priceRange: '₹₹',
    contactPoint: [{ '@type': 'ContactPoint', telephone: `+${s.whatsapp.replace(/\D/g, '')}`, contactType: 'sales', areaServed: 'IN' }],
    areaServed: ['IN', 'US', 'GB', 'AE', 'CA', 'AU', 'SG'],
    sameAs: [s.instagram, s.linkedin, s.behance, s.facebook, s.youtube].filter(Boolean),
    knowsAbout: ['Shopify', 'Shopify Plus', 'WooCommerce', 'React Native', 'Brand identity', 'Performance marketing', 'AI chatbots'],
  };
  return (
    <html lang="en-IN">
      <head>
        <link rel="preload" href="/fonts/poppins-700.woff2" as="font" type="font/woff2" crossOrigin="" />
        <link rel="preload" href="/fonts/poppins-400.woff2" as="font" type="font/woff2" crossOrigin="" />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(org) }} />
      </head>
      <body>
        {children}
        {s.gtm_id && (
          <Script id="gtm" strategy="afterInteractive">{`(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','${s.gtm_id}');`}</Script>
        )}
        {(s.ga_id || s.gads_id) && (
          <>
            <Script src={`https://www.googletagmanager.com/gtag/js?id=${s.ga_id || s.gads_id}`} strategy="afterInteractive" />
            <Script id="gtag" strategy="afterInteractive">{`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}window.gtag=gtag;gtag('js',new Date());${[s.ga_id, s.gads_id].filter(Boolean).map((id) => `gtag('config','${id}');`).join('')}`}</Script>
          </>
        )}
        {s.clarity_id && (
          <Script id="clarity" strategy="lazyOnload">{`(function(c,l,a,r,i,t,y){c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);})(window,document,"clarity","script","${s.clarity_id}");`}</Script>
        )}
        {s.meta_pixel_id && (
          <Script id="meta-pixel" strategy="afterInteractive">{`!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');fbq('init','${s.meta_pixel_id}');fbq('track','PageView');`}</Script>
        )}
      </body>
    </html>
  );
}
