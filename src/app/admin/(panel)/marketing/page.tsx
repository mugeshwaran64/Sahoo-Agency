import { requireAdmin } from '@/lib/admin-auth';
import { saveMarketing } from '../../actions';

type App = {
  key: string; name: string; what: string; color: string; letter: string;
  fields: { name: string; label: string; ph: string; help: string }[];
  steps: string[]; link: [string, string];
};

const APPS: App[] = [
  { key: 'gsc', name: 'Google Search Console', letter: 'G', color: '#4285F4',
    what: 'Gets your pages into Google search and shows the keywords people find you with. Do this first.',
    fields: [{ name: 'gsc_verification', label: 'Verification code', ph: 'e.g. 3hX1aB-Yq…', help: 'Only the content="…" value of the HTML tag.' }],
    steps: ['Open Search Console → Add property → URL prefix → paste your website URL.', 'Choose "HTML tag", copy only the code inside content="…".', 'Paste it here, Save, then click Verify in Search Console.', 'In Search Console → Sitemaps, submit: sitemap.xml'],
    link: ['https://search.google.com/search-console', 'Open Search Console'] },
  { key: 'ga', name: 'Google Analytics 4', letter: 'A', color: '#E37400',
    what: 'Visitors, traffic sources and leads. Contact form sends a "generate_lead" event automatically.',
    fields: [{ name: 'ga_id', label: 'Measurement ID', ph: 'G-XXXXXXXXXX', help: 'Admin → Data streams → Web → Measurement ID.' }],
    steps: ['Create a GA4 property and a Web data stream for your site.', 'Copy the Measurement ID (starts with G-).', 'Paste it here and Save. In GA4 → Admin → Events, mark "generate_lead" as a key event.'],
    link: ['https://analytics.google.com', 'Open Google Analytics'] },
  { key: 'gads', name: 'Google Ads conversions', letter: 'A', color: '#34A853',
    what: 'Counts every contact-form lead as a conversion, so Google Ads can find more people like them.',
    fields: [
      { name: 'gads_id', label: 'Conversion ID', ph: 'AW-123456789', help: 'Goals → Conversions → your lead action → Tag setup.' },
      { name: 'gads_lead_label', label: 'Lead conversion label', ph: 'AbC-D_efG12', help: 'The part after the / in send_to.' },
    ],
    steps: ['Google Ads → Goals → Conversions → New → Website → "Submit lead form".', 'Choose "Install the tag yourself" and copy send_to: AW-XXXX/label.', 'Paste the AW- part and the label here.'],
    link: ['https://ads.google.com', 'Open Google Ads'] },
  { key: 'gtm', name: 'Google Tag Manager', letter: 'T', color: '#246FDB',
    what: 'Optional. Only if your marketer manages tags in GTM. Leave empty otherwise.',
    fields: [{ name: 'gtm_id', label: 'Container ID', ph: 'GTM-XXXXXXX', help: '' }],
    steps: ['Create a container for Web and copy the ID (GTM-…).', 'Don\u2019t add GA4 in both GTM and above, or visits count twice.'],
    link: ['https://tagmanager.google.com', 'Open Tag Manager'] },
  { key: 'meta', name: 'Meta Pixel (Facebook & Instagram ads)', letter: 'f', color: '#0866FF',
    what: 'Tracks PageView, Contact (WhatsApp/call clicks) and Lead (form) for your Meta ads.',
    fields: [
      { name: 'meta_pixel_id', label: 'Pixel / Dataset ID', ph: '123456789012345', help: 'Numbers only.' },
      { name: 'fb_domain_verification', label: 'Domain verification code', ph: 'abc123…', help: 'Business settings → Brand safety → Domains → Meta-tag method.' },
    ],
    steps: ['Events Manager → Connect data sources → Web → name it → copy the ID.', 'Business settings → Domains → add your domain → copy the meta-tag code.', 'Paste both here and Save, then press Verify in Meta.'],
    link: ['https://business.facebook.com/events_manager', 'Open Events Manager'] },
  { key: 'bing', name: 'Bing Webmaster Tools', letter: 'b', color: '#008373',
    what: 'Bing, Yahoo and DuckDuckGo search, plus ChatGPT search, which uses Bing\u2019s index.',
    fields: [{ name: 'bing_verification', label: 'Verification code', ph: 'msvalidate.01 content', help: 'Only the content="…" value.' }],
    steps: ['Easiest: sign in and choose "Import from Google Search Console".', 'Or: Add site → HTML Meta Tag → copy the content value → paste here.'],
    link: ['https://www.bing.com/webmasters', 'Open Bing Webmaster'] },
  { key: 'clarity', name: 'Microsoft Clarity (free heatmaps)', letter: 'C', color: '#7A3CE0',
    what: 'Watch session recordings and heatmaps to see where visitors drop off. Best free CRO tool.',
    fields: [{ name: 'clarity_id', label: 'Project ID', ph: 'abcd1234ef', help: 'Settings → Overview → Project ID.' }],
    steps: ['Create a free project for your website.', 'Copy the Project ID and paste it here.'],
    link: ['https://clarity.microsoft.com', 'Open Clarity'] },
];

export default async function Marketing({ searchParams }: { searchParams: Promise<{ saved?: string; bad?: string }> }) {
  const sp = await searchParams;
  const { db } = await requireAdmin();
  const { data } = await db.from('settings').select('data').eq('id', 1).maybeSingle();
  const s = (data?.data || {}) as Record<string, string | null>;
  const on = (a: App) => a.fields.every((f) => s[f.name]) ;
  const count = APPS.filter(on).length;
  return (
    <>
      <div className="ad-top"><div><h1>Google &amp; marketing</h1><p>{count} of {APPS.length} connected. Paste an ID, save, and it goes live on every page.</p></div></div>
      {sp.saved && <div className="flash">Saved. Tracking codes are live on the website now.</div>}
      {sp.bad && <div className="flash bad">These didn&rsquo;t look right and weren&rsquo;t saved: {sp.bad}. Check the format shown under each box.</div>}
      <form action={saveMarketing} className="mk-apps">
        {APPS.map((a) => (
          <section key={a.key} className="card mk-app">
            <div className="mk-h">
              <i style={{ background: a.color }}>{a.letter}</i>
              <div><b>{a.name}</b><small>{a.what}</small></div>
              <span className={`pill ${on(a) ? 'on' : ''}`}>{on(a) ? 'Connected' : 'Not connected'}</span>
            </div>
            <div className="mk-f">
              {a.fields.map((f) => (
                <label key={f.name} className="fld"><span>{f.label}</span>
                  <input name={f.name} defaultValue={s[f.name] || ''} placeholder={f.ph} spellCheck={false} autoComplete="off" />
                  {f.help && <small>{f.help}</small>}</label>
              ))}
            </div>
            <details className="mk-steps"><summary>How to get it</summary>
              <ol>{a.steps.map((x) => <li key={x}>{x}</li>)}</ol>
              <a href={a.link[0]} target="_blank" rel="noopener">{a.link[1]} ↗</a>
            </details>
          </section>
        ))}
        <div className="pe-save"><span>Codes are checked for the right format before they go live.</span><div className="pe-save-a"><button className="btn red" type="submit">Save connections</button></div></div>
      </form>
    </>
  );
}
