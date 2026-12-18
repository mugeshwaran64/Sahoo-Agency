import Script from 'next/script';
import shared from '@/content/shared';
import { getEdits, getSettings, getUrlMap } from '@/lib/data';
import { relink } from '@/lib/render';
import { Header, Footer } from './Chrome';

type Props = {
  html?: string;
  script?: string;
  themeNames?: Record<string, string>;
  children?: React.ReactNode;
  /** nav href to mark as the current page */
  active?: string;
};

/** Renders a page: shared SVG symbols, header, page body (+ optional React content), footer and scripts. */
export default async function SitePage({ html, script, themeNames, children, active }: Props) {
  const [s, e, urls] = await Promise.all([getSettings(), getEdits('*'), getUrlMap()]);
  const boot = `window.__SAHOO__=${JSON.stringify({ wa: `https://wa.me/${s.whatsapp.replace(/\D/g, '')}`, ...(s.gads_id && s.gads_lead_label ? { ads: `${s.gads_id}/${s.gads_lead_label}` } : {}) })};` +
    (themeNames ? `window.__THEME_NAMES__=${JSON.stringify(themeNames)};` : '');
  return (
    <>
      <a href="#main" className="skip-link">Skip to content</a>
      <div id="top" style={{ display: 'contents' }} dangerouslySetInnerHTML={{ __html: shared.symbols }} />
      <Header s={s} active={active} e={e} urls={urls} />
      <main id="main" style={{ display: 'contents' }}>
        {html && <div style={{ display: 'contents' }} dangerouslySetInnerHTML={{ __html: relink(html, urls) }} />}
        {children}
      </main>
      <Footer s={s} e={e} urls={urls} />
      <div style={{ display: 'contents' }} dangerouslySetInnerHTML={{ __html: shared.totop }} />
      <script dangerouslySetInnerHTML={{ __html: boot }} />
      <Script src="/js/chrome.js" strategy="afterInteractive" />
      {script && <Script src={script} strategy="afterInteractive" />}
    </>
  );
}
