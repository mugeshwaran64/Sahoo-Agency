import '@/styles/index.css';
import './services.css';
import page from '@/content/page-index';
import SitePage from '@/components/SitePage';
import { applyEdits, pick } from '@/lib/content-edit';
import { getEdits, getSettings } from '@/lib/data';
import { fill, promoteH1, sectionById } from '@/lib/render';
import { pageMetadata } from '@/lib/seo';
import { pageSeo, CUT } from '@/lib/edit-pages';
import { SERVICES, FAQ } from './data';

export const revalidate = 300;

export const generateMetadata = () => pageMetadata('/services', pageSeo('/services'));

const Arrow = () => (
  <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 12 12 4M5.5 4H12v6.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>
);

export default async function Services() {
  const [s, e] = await Promise.all([getSettings(), getEdits('/services')]);
  const main = page.main;
  const [rawPanels, growth, process] = applyEdits(
    [sectionById(main, 'services'), sectionById(main, 'marketing'), sectionById(main, 'process')].join(CUT), e).split(CUT);
  const panels = promoteH1(rawPanels);
  const t = (k: string, d: string) => pick(e, k, d);
  const services = SERVICES.map((x, i) => ({
    ...x, name: t(`svc.${i}.name`, x.name), time: t(`svc.${i}.time`, x.time), best: t(`svc.${i}.best`, x.best),
    gets: t(`svc.${i}.gets`, x.gets.join('\n')).split('\n').map((g) => g.trim()).filter(Boolean),
  }));
  const faq = FAQ.map(([q, a], i): [string, string] => [t(`faq.${i}.q`, q), t(`faq.${i}.a`, a)]);
  const base = s.site_url;

  const ld = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'FAQPage',
        mainEntity: faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })),
      },
      {
        '@type': 'ItemList',
        name: 'Services',
        itemListElement: services.map((x, i) => ({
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
        <h2 id="sx-title" className="sx-h rv">{t('sx.h.a', 'What you ')}<em>{t('sx.h.b', 'get.')}</em></h2>
        <div className="sx-grid sw">
          {services.map((x) => (
            <article key={x.service + x.icon} className="sx-card rv">
              <div className="sx-top">
                <span className="sx-ic">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={x.icon} alt="" width={22} height={22} loading="lazy" />
                </span>
                <span className="sx-time">{x.time}</span>
              </div>
              <h3>{x.name}</h3>
              <p className="sx-best">{x.best}</p>
              <ul>{x.gets.map((g, j) => <li key={j}>{g}</li>)}</ul>
              <a className="sx-go" href={x.href ?? `/contact?service=${encodeURIComponent(x.service)}`}>
                {x.href ? 'See the work' : 'Get a quote'} <Arrow />
              </a>
            </article>
          ))}
        </div>
      </section>

      <div className="pg-svc" dangerouslySetInnerHTML={{ __html: fill(growth + process, s) }} />

      <section className="sq" aria-labelledby="sq-title">
        <h2 id="sq-title" className="sx-h rv">{t('sq.h.a', 'Good questions, ')}<em>{t('sq.h.b', 'straight answers.')}</em></h2>
        <div className="sq-list rv">
          {faq.map(([q, a], i) => (
            <details key={i} className="sq-item" open={i === 0}>
              <summary>{q}<i aria-hidden="true" /></summary>
              <p>{a}</p>
            </details>
          ))}
        </div>
      </section>

      <section className="sc rv" aria-labelledby="sc-title">
        <h2 id="sc-title">{t('sc.h.a', 'Tell us what you\u2019re ')}<em>{t('sc.h.b', 'building.')}</em></h2>
        <div className="sc-acts">
          <a className="sc-btn" href="/contact">{t('sc.btn', 'Start a project')} <Arrow /></a>
          <a className="sc-btn ghost" href={`https://wa.me/${s.whatsapp}`} target="_blank" rel="noopener">{t('sc.wa', 'WhatsApp us')}</a>
        </div>
      </section>
    </SitePage>
  );
}
