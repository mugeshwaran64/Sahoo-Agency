import '@/styles/index.css';
import '../services/services.css';
import page from '@/content/page-index';
import SitePage from '@/components/SitePage';
import { getSettings } from '@/lib/data';
import { fill, promoteH1, sectionById } from '@/lib/render';
import { pageMetadata } from '@/lib/seo';

export const revalidate = 300;

export const generateMetadata = () => pageMetadata('/contact', {
  title: 'Contact Us | Shopify, App & Brand Projects | SAHOO Ventures',
  description: 'Tell us what you are building. Message us on WhatsApp, call or send the form. We reply within a few hours, Monday to Saturday, from Bengaluru.',
});

export default async function Contact() {
  const s = await getSettings();
  const base = s.site_url;
  const form = promoteH1(sectionById(page.main, 'contact'));
  const ld = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'ContactPage', name: 'Contact', url: `${base}/contact`,
        mainEntity: {
          '@type': 'ProfessionalService', name: s.brand_name, url: base, email: s.email, telephone: `+${s.whatsapp}`,
          address: { '@type': 'PostalAddress', streetAddress: s.address, addressLocality: 'Bengaluru', addressRegion: 'Karnataka', addressCountry: 'IN' },
          openingHoursSpecification: [{ '@type': 'OpeningHoursSpecification', dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'], opens: '10:00', closes: '20:00' }],
        },
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: `${base}/` },
          { '@type': 'ListItem', position: 2, name: 'Contact', item: `${base}/contact` },
        ],
      },
    ],
  };
  return (
    <SitePage active="/contact" script="/js/contact.js">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld).replace(/</g, '\\u003c') }} />
      <div className="pg-contact" dangerouslySetInnerHTML={{ __html: fill(form, s) }} />
    </SitePage>
  );
}
