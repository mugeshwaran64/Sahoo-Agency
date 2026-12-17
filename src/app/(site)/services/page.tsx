import '@/styles/index.css';
import './services.css';
import page from '@/content/page-index';
import SitePage from '@/components/SitePage';
import { getSettings } from '@/lib/data';
import { fill, promoteH1, sectionById } from '@/lib/render';
import { pageMetadata } from '@/lib/seo';
import { SERVICES, FAQ } from './data';

export const revalidate = 300;

export const generateMetadata = () => pageMetadata('/services', {
  title: 'Shopify, App & AI Development Services | SAHOO Ventures',
  description: 'Shopify and WooCommerce stores, mobile apps, SaaS, CRM automation, AI chatbots and growth marketing from one Bengaluru studio. Fixed price, in writing.',
});

const Arrow = () => (
  <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 12 12 4M5.5 4H12v6.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>
);

export default async function Services() {
  const s = await getSettings();
  const main = page.main;
  const panels = promoteH1(sectionById(main, 'services'));
  const growth = sectionById(main, 'marketing');
  const process = sectionById(main, 'process');
  const base = s.site_url;

  const ld = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'FAQPage',
        mainEntity: FAQ.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })),
      },
      {
        '@type': 'ItemList',
        name: 'Services',
        itemListElement: SERVICES.map((x, i) => ({
          '@type': 'ListItem', position: i + 1,
          item: { '@type': 'Service', name: x.name, description: x.best, provider: { '@type': 'Organization', name: s.brand_name, url: base }, areaServed: ['IN', 'Worldwide'] },
        })),
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: `${base}/` },
          { '@type': 'ListItem', position: 2, name: 'Services', item: `${base}/services` },
        ],
      },
    ],
  };

  return (
    <SitePage active="/services" script="/js/services.js">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld).replace(/</g, '\\u003c') }} />
      <div className="pg-svc" dangerouslySetInnerHTML={{ __html: fill(panels, s) }} />

      <section className="sx" aria-labelledby="sx-title">
        <h2 id="sx-title" className="sx-h rv">What you <em>get.</em></h2>
        <div className="sx-grid sw">
          {SERVICES.map((x) => (
            <article key={x.name} className="sx-card rv">
              <div className="sx-top">
                <span className="sx-ic">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={x.icon} alt="" width={22} height={22} loading="lazy" />
                </span>
                <span className="sx-time">{x.time}</span>
              </div>
              <h3>{x.name}</h3>
              <p className="sx-best">{x.best}</p>
              <ul>{x.gets.map((g) => <li key={g}>{g}</li>)}</ul>
              <a className="sx-go" href={x.href ?? `/contact?service=${encodeURIComponent(x.service)}`}>
                {x.href ? 'See the work' : 'Get a quote'} <Arrow />
              </a>
            </article>
          ))}
        </div>
      </section>

      <div className="pg-svc" dangerouslySetInnerHTML={{ __html: fill(growth + process, s) }} />

      <section className="sq" aria-labelledby="sq-title">
        <h2 id="sq-title" className="sx-h rv">Good questions, <em>straight answers.</em></h2>
        <div className="sq-list rv">
          {FAQ.map(([q, a], i) => (
            <details key={q} className="sq-item" open={i === 0}>
              <summary>{q}<i aria-hidden="true" /></summary>
              <p>{a}</p>
            </details>
          ))}
        </div>
      </section>

      <section className="sc rv" aria-labelledby="sc-title">
        <h2 id="sc-title">Tell us what you&rsquo;re <em>building.</em></h2>
        <div className="sc-acts">
          <a className="sc-btn" href="/contact">Start a project <Arrow /></a>
          <a className="sc-btn ghost" href={`https://wa.me/${s.whatsapp}`} target="_blank" rel="noopener">WhatsApp us</a>
        </div>
      </section>
    </SitePage>
  );
}
