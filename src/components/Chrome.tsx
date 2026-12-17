import type { Settings } from '@/lib/types';
import { formatPhone } from '@/lib/render';

/* Site header + footer, shared by every public page. Plain <a> tags on purpose:
   each page boots its own scripts, so full page loads keep them predictable. */

export const NAV: [string, string][] = [
  ['/services', 'Services'], ['/products', 'Products'], ['/themes', 'Themes'], ['/brand-identity', 'Branding'],
  ['/stack', 'Stack'], ['/about', 'About'], ['/careers', 'Careers'],
];
const MOBILE_NAV: [string, string][] = [
  ['/services', 'Services'], ['/products', 'Products'], ['/themes', 'Shopify themes'], ['/brand-identity', 'Brand identity'],
  ['/stack', 'Which platform?'], ['/about', 'About us'], ['/careers', 'Careers'], ['/contact', 'Contact'],
];

const Arrow = () => (
  <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 12 12 4M5.5 4H12v6.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>
);

export const Icon = {
  wa: (
    <svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2.2a9.8 9.8 0 0 0-8.4 14.8L2.3 21.8l4.9-1.3A9.8 9.8 0 1 0 12 2.2Zm0 17.8a8 8 0 0 1-4.1-1.1l-.3-.2-2.9.8.8-2.8-.2-.3A8 8 0 1 1 12 20Zm4.4-6c-.2-.1-1.4-.7-1.7-.8-.2-.1-.4-.1-.5.1l-.8 1c-.1.2-.3.2-.5.1a6.6 6.6 0 0 1-3.3-2.9c-.2-.4.3-.4.8-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.5-.4h-.5a.9.9 0 0 0-.7.3 2.8 2.8 0 0 0-.9 2.1 4.9 4.9 0 0 0 1 2.6 11.2 11.2 0 0 0 4.3 3.8c1.6.7 2.2.7 3 .6.5-.1 1.4-.6 1.6-1.1.2-.6.2-1 .1-1.1l-.5-.3Z" /></svg>
  ),
  phone: (
    <svg viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" d="M5 3.5h3.2l1.6 4.2-2.1 1.4a11 11 0 0 0 5.2 5.2l1.4-2.1 4.2 1.6V17a2.5 2.5 0 0 1-2.7 2.5A15.5 15.5 0 0 1 2.5 6.2 2.5 2.5 0 0 1 5 3.5Z" /></svg>
  ),
  mail: (
    <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="3" fill="none" stroke="currentColor" strokeWidth="1.8" /><path d="m4 7 8 6 8-6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>
  ),
  pin: (
    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21Z" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" /><circle cx="12" cy="9.5" r="2.5" fill="none" stroke="currentColor" strokeWidth="1.8" /></svg>
  ),
  instagram: (
    <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="3.5" width="17" height="17" rx="5" fill="none" stroke="currentColor" strokeWidth="1.8" /><circle cx="12" cy="12" r="4" fill="none" stroke="currentColor" strokeWidth="1.8" /><circle cx="17.2" cy="6.8" r="1.1" fill="currentColor" /></svg>
  ),
  linkedin: (
    <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="3.5" width="17" height="17" rx="3.5" fill="none" stroke="currentColor" strokeWidth="1.8" /><path d="M8 10.5V16M12 16v-5.5M12 13a2.5 2.5 0 0 1 5 0v3" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" /><circle cx="8" cy="7.8" r="1.1" fill="currentColor" /></svg>
  ),
  behance: (
    <svg viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" d="M3 6.5h5a2.6 2.6 0 0 1 0 5.2H3V6.5Zm0 5.2h5.6a2.9 2.9 0 0 1 0 5.8H3v-5.8Z" /><path fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" d="M14.5 13.6h6.3a3.2 3.2 0 1 0-1 2.6M15.5 7.5h4" /></svg>
  ),
  facebook: (
    <svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M13.5 21v-7.4h2.6l.4-3h-3V8.7c0-.9.3-1.5 1.5-1.5h1.6V4.5a21 21 0 0 0-2.3-.1c-2.3 0-3.9 1.4-3.9 4v2.2H7.8v3h2.6V21h3.1Z" /></svg>
  ),
  youtube: (
    <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="2.5" y="5.5" width="19" height="13" rx="4" fill="none" stroke="currentColor" strokeWidth="1.8" /><path d="m10 9.2 5 2.8-5 2.8V9.2Z" fill="currentColor" /></svg>
  ),
};

type Social = { key: keyof typeof Icon; label: string; url: string };
export function socials(s: Settings): Social[] {
  const list: [keyof typeof Icon, string, string | null | undefined][] = [
    ['instagram', 'Instagram', s.instagram], ['linkedin', 'LinkedIn', s.linkedin], ['behance', 'Behance', s.behance],
    ['facebook', 'Facebook', s.facebook], ['youtube', 'YouTube', s.youtube],
  ];
  return list.filter(([, , u]) => !!u && /^https?:\/\//.test(u!)).map(([key, label, url]) => ({ key, label, url: url! }));
}

function Social({ s, wa }: { s: Settings; wa: string }) {
  if (!socials(s).length) return null; // WhatsApp alone is already shown next to it
  return (
    <div className="soc">
      <a href={wa} target="_blank" rel="noopener" aria-label="WhatsApp">{Icon.wa}</a>
      {socials(s).map((x) => (
        <a key={x.key} href={x.url} target="_blank" rel="noopener me" aria-label={x.label}>{Icon[x.key]}</a>
      ))}
    </div>
  );
}

function Logo({ s }: { s: Settings }) {
  return (
    <a href="/" className="logo" aria-label={`${s.brand_name} home`}>
      {s.logo_url ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={s.logo_url} alt={s.brand_name} height={40} style={{ height: 40, width: 'auto', display: 'block' }} />
      ) : (
        <>
          <span className="logo-mark"><span className="logo-type">SAH</span><svg><use href="#inf" /></svg><span className="logo-v">VENTURES</span></span>
          <span className="logo-tag">BUILD · BRAND · GROW</span>
        </>
      )}
    </a>
  );
}

const waLink = (s: Settings) => `https://wa.me/${s.whatsapp.replace(/\D/g, '')}`;

export function Header({ s, active }: { s: Settings; active?: string }) {
  const wa = waLink(s);
  const cur = (href: string) => (active === href ? { 'aria-current': 'page' as const } : {});
  return (
    <header className="hd" id="hd">
      <div className="hd-in">
        <Logo s={s} />
        <nav className="hd-nav" aria-label="Primary">
          <span className="hd-pill" aria-hidden="true" />
          {NAV.map(([href, label]) => <a key={href} href={href} {...cur(href)}>{label}</a>)}
        </nav>
        <div className="hd-r">
          <a href={wa} className="hd-wa" target="_blank" rel="noopener" aria-label="Chat on WhatsApp" data-track="whatsapp_click">{Icon.wa}</a>
          <a href="/contact" className="cta hd-cta" {...cur('/contact')}>
            <span className="roll"><span>Let&rsquo;s Talk</span><span>Let&rsquo;s Talk</span></span>
            <span className="cta-icon" aria-hidden="true"><svg><use href="#ne" /></svg><svg><use href="#ne" /></svg></span>
          </a>
          <button className="hd-menu" type="button" aria-expanded="false" aria-controls="mnav" aria-label="Open menu">
            <span className="hd-menu-t">Menu</span><span className="hd-bars" aria-hidden="true"><i /><i /></span>
          </button>
        </div>
      </div>

      <div className="mnav" id="mnav" aria-label="Menu" role="dialog" aria-modal="true">
        <nav className="mnav-links" aria-label="Mobile">
          {MOBILE_NAV.map(([href, label], i) => (
            <a key={href} href={href} style={{ '--i': i } as React.CSSProperties} {...cur(href)}><span>{label}</span><Arrow /></a>
          ))}
        </nav>
        <div className="mnav-foot">
          <a href="/contact" className="mnav-cta">Start a project <Arrow /></a>
          <div className="mnav-quick">
            <a href={wa} target="_blank" rel="noopener" data-track="whatsapp_click">{Icon.wa}WhatsApp</a>
            <a href={`tel:+${s.whatsapp}`} data-track="call_click">{Icon.phone}Call</a>
            <a href={`mailto:${s.email}`}>{Icon.mail}Email</a>
          </div>
          <Social s={s} wa={wa} />
        </div>
      </div>
    </header>
  );
}

const FT_COLS: [string, [string, string][]][] = [
  ['Explore', [['/services', 'Services'], ['/products', 'Products'], ['/themes', 'Shopify themes'], ['/brand-identity', 'Brand identity'], ['/stack', 'Which platform?']]],
  ['Company', [['/about', 'About us'], ['/careers', 'Careers'], ['/contact', 'Contact'], ['/#work', 'Our work']]],
  ['Legal', [['/privacy', 'Privacy policy'], ['/terms', 'Terms of service']]],
];

export function Footer({ s }: { s: Settings }) {
  const wa = waLink(s);
  return (
    <footer className="sf" id="footer">
      <div className="sf-top">
        <div className="sf-brand">
          <Logo s={s} />
          <ul className="sf-contact">
            <li><a href={wa} target="_blank" rel="noopener" data-track="whatsapp_click">{Icon.wa}{formatPhone(s.whatsapp)}</a></li>
            <li><a href={`mailto:${s.email}`}>{Icon.mail}{s.email}</a></li>
            {s.address && <li><span>{Icon.pin}{s.address}</span></li>}
          </ul>
          <Social s={s} wa={wa} />
        </div>
        {FT_COLS.map(([title, links]) => (
          <details className="sf-col" key={title} open>
            <summary>{title}<i aria-hidden="true" /></summary>
            <div>{links.map(([href, label]) => <a key={href} href={href}>{label}</a>)}</div>
          </details>
        ))}
        <a href="/contact" className="sf-card">
          <b>Got a project in mind?</b>
          <span>Let&rsquo;s talk <i aria-hidden="true"><Arrow /></i></span>
        </a>
      </div>
      <div className="sf-bot">
        <span>&copy; {new Date().getFullYear()} {s.brand_name}</span>
        <span className="sf-clock" id="ftClock"><i aria-hidden="true" />Bengaluru <b id="ftTime">--:--</b> <em id="ftState">IST</em></span>
        <a href="#top" className="sf-up" id="ftUp">Back to top <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 13V3M3.5 7.5 8 3l4.5 4.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg></a>
      </div>
    </footer>
  );
}
