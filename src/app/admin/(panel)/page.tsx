import Link from 'next/link';
import { requireAdmin } from '@/lib/admin-auth';
import type { Lead } from '@/lib/types';
import { EDIT_PAGES, slugOf } from '@/lib/edit-pages';

type Check = { label: string; done: boolean; href: string; why: string };

export default async function Dashboard() {
  const { db } = await requireAdmin();
  const since = new Date(Date.now() - 30 * 864e5).toISOString();
  const count = (t: string, f?: (q: any) => any) => { let q = db.from(t).select('id', { count: 'exact', head: true }); if (f) q = f(q); return q; };

  // everything in one parallel round trip
  const [l30, lNew, won, apps, projects, themes, reviews, jobs, insta, recent, svc, row, ig] = await Promise.all([
    count('leads', (q) => q.gte('created_at', since)), count('leads', (q) => q.eq('status', 'new')), count('leads', (q) => q.eq('status', 'won')),
    count('applications', (q) => q.eq('status', 'new')), count('projects'), count('themes'), count('reviews', (q) => q.eq('published', true)),
    count('jobs', (q) => q.eq('published', true)), count('insta_posts', (q) => q.eq('published', true)),
    db.from('leads').select('*').order('created_at', { ascending: false }).limit(6),
    db.from('leads').select('service').gte('created_at', since),
    db.from('settings').select('data').eq('id', 1).maybeSingle(),
    db.from('integrations').select('username').eq('key', 'instagram').maybeSingle(),
  ]);
  const s = (row.data?.data || {}) as Record<string, any>;
  const siteUrl: string = s.site_url || process.env.NEXT_PUBLIC_SITE_URL || '';
  const host = siteUrl.replace(/^https?:\/\//, '').replace(/\/$/, '');
  const customDomain = !!host && !/\.vercel\.app$/.test(host);

  const bySvc = Object.entries((svc.data || []).reduce<Record<string, number>>((a, r: any) => { const k = r.service || 'Other'; a[k] = (a[k] || 0) + 1; return a; }, {}))
    .sort((a, b) => b[1] - a[1]).slice(0, 5);
  const max = Math.max(1, ...bySvc.map(([, n]) => n));
  const socials = ['instagram', 'linkedin', 'behance', 'facebook', 'youtube'].filter((k) => s[k]).length;

  const checks: Check[] = [
    { label: 'Connect your own domain', done: customDomain, href: '/admin/domain', why: 'A .com builds trust and ranks better than a vercel.app link.' },
    { label: 'Google Search Console', done: !!s.gsc_verification, href: '/admin/marketing', why: 'Gets every page indexed on Google.' },
    { label: 'Google Analytics 4', done: !!s.ga_id, href: '/admin/marketing', why: 'Know where visitors and leads come from.' },
    { label: 'Meta Pixel', done: !!s.meta_pixel_id, href: '/admin/marketing', why: 'Needed before running Instagram / Facebook ads.' },
    { label: 'Clarity heatmaps', done: !!s.clarity_id, href: '/admin/marketing', why: 'See where visitors drop off (free CRO).' },
    { label: 'Bing Webmaster', done: !!s.bing_verification, href: '/admin/marketing', why: 'Bing, Yahoo and ChatGPT search.' },
    { label: 'Upload your logo', done: !!s.logo_url, href: '/admin/settings', why: 'Shown in the header and Google results.' },
    { label: 'Favicon / app icon', done: !!s.favicon_url, href: '/admin/settings', why: 'The small icon in browser tabs and Google.' },
    { label: 'Share image (1200×630)', done: !!s.og_image, href: '/admin/settings', why: 'Preview picture when links are shared on WhatsApp.' },
    { label: 'Add 2+ social links', done: socials >= 2, href: '/admin/settings', why: 'Google links your profiles to the brand.' },
    { label: 'Instagram feed', done: !!ig.data?.username || (insta.count ?? 0) > 0, href: '/admin/settings#instagram', why: 'Fresh posts on the About page.' },
    { label: 'Real client testimonials', done: (reviews.count ?? 0) > 0, href: '/admin/reviews', why: 'The biggest trust signal; the section stays hidden until added.' },
    { label: '6+ projects in Work', done: (projects.count ?? 0) >= 6, href: '/admin/projects', why: 'Proof of work right on the home page.' },
  ];
  const done = checks.filter((c) => c.done).length;
  const pct = Math.round((done / checks.length) * 100);

  return (
    <>
      <div className="ad-top"><div><h1>Dashboard</h1><p>Your website at a glance, last 30 days.</p></div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}><a className="btn ghost" href={siteUrl || '/'} target="_blank" rel="noopener">View site ↗</a><Link className="btn red" href="/admin/leads">Open leads</Link></div></div>

      <div className="stats">
        <div className="card stat hl"><span>New leads (30 days)</span><b>{l30.count ?? 0}</b></div>
        <div className="card stat"><span>Waiting for reply</span><b>{lNew.count ?? 0}</b></div>
        <div className="card stat"><span>Won</span><b>{won.count ?? 0}</b></div>
        <div className="card stat"><span>New applications</span><b>{apps.count ?? 0}</b></div>
      </div>

      <div className="dash">
        <div className="dash-l">
          <section className="card launch">
            <div className="launch-h">
              <div><b>Website launch checklist</b><small>{done} of {checks.length} done. Finish these for the best Google ranking and more leads.</small></div>
              <span className="launch-pct">{pct}%</span>
            </div>
            <div className="launch-bar"><i style={{ width: `${pct}%` }} /></div>
            <div className="launch-list">
              {[...checks].sort((a, b) => Number(a.done) - Number(b.done)).map((c) => (
                <Link key={c.label} href={c.href} className={`launch-i${c.done ? ' ok' : ''}`}>
                  <i aria-hidden="true">{c.done ? '✓' : ''}</i>
                  <span><b>{c.label}</b><small>{c.why}</small></span>
                  <em>{c.done ? 'Done' : 'Set up →'}</em>
                </Link>
              ))}
            </div>
          </section>

          <section className="card">
            <div className="row" style={{ justifyContent: 'space-between' }}><b>Latest leads</b><Link className="btn ghost sm" href="/admin/leads">All leads</Link></div>
            {(recent.data as Lead[] | null)?.length ? (recent.data as Lead[]).map((l) => (
              <div className="row" key={l.id}><div className="ti"><b>{l.name}</b><small>{l.service || '—'} · {new Date(l.created_at).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Kolkata' })}</small></div><span className={`pill ${l.status}`}>{l.status}</span></div>
            )) : <div className="empty"><b>No leads yet</b>New contact form submissions appear here.</div>}
          </section>
        </div>

        <div className="dash-r">
          <section className="card" style={{ padding: 20 }}>
            <b>Domain</b>
            <div className="dom-st">
              <i className={customDomain ? 'on' : ''} />
              <div><b>{host || 'Not set'}</b><small>{customDomain ? 'Your own domain is the main address.' : 'Using the free Vercel address.'}</small></div>
            </div>
            <Link className="btn ghost sm" href="/admin/domain" style={{ marginTop: 12 }}>{customDomain ? 'Manage domain' : 'Connect a domain'}</Link>
          </section>

          <section className="card" style={{ padding: 20 }}>
            <b>Edit a page</b>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 12 }}>
              {EDIT_PAGES.map((p) => <Link key={p.path} className="btn ghost sm" href={`/admin/pages/${slugOf(p.path)}`}>{p.label}</Link>)}
            </div>
          </section>

          <section className="card" style={{ padding: 20 }}>
            <b>What people ask for</b>
            <div style={{ display: 'grid', gap: 10, marginTop: 14 }}>
              {bySvc.length ? bySvc.map(([k, n]) => (
                <div key={k}><div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13 }}><span>{k}</span><b>{n}</b></div>
                  <div style={{ height: 6, borderRadius: 4, background: '#F1EEED', marginTop: 4 }}><div style={{ width: `${(n / max) * 100}%`, height: '100%', borderRadius: 4, background: 'var(--red)' }} /></div></div>
              )) : <small style={{ color: 'var(--muted)' }}>No data yet.</small>}
            </div>
          </section>

          <section className="card" style={{ padding: 20, display: 'grid', gap: 8 }}>
            <b>Website content</b>
            {[['Projects', projects.count, '/admin/projects'], ['Themes', themes.count, '/admin/themes'], ['Live testimonials', reviews.count, '/admin/reviews'], ['Open jobs', jobs.count, '/admin/jobs'], ['Instagram posts', insta.count, '/admin/instagram']].map(([k, n, h]) => (
              <Link key={String(k)} href={String(h)} style={{ display: 'flex', justifyContent: 'space-between' }}><span>{k}</span><b>{n ?? 0}</b></Link>
            ))}
          </section>

          <section className="card" style={{ padding: 20 }}>
            <b>Also do outside the website</b>
            <ul className="todo">
              <li><a href="https://business.google.com" target="_blank" rel="noopener">Google Business Profile ↗</a><small>Shows you on Google Maps for &ldquo;Shopify developer Bengaluru&rdquo;. Ask happy clients for Google reviews.</small></li>
              <li><a href="https://search.google.com/search-console" target="_blank" rel="noopener">Submit sitemap.xml ↗</a><small>In Search Console → Sitemaps, after verifying.</small></li>
              <li><a href="https://pagespeed.web.dev" target="_blank" rel="noopener">Test speed (PageSpeed) ↗</a><small>Check your live URL on mobile.</small></li>
              <li><a href="https://www.shopify.com/partners/directory" target="_blank" rel="noopener">Shopify Partner Directory ↗</a><small>Free, high-trust listing and backlink.</small></li>
            </ul>
          </section>
        </div>
      </div>
    </>
  );
}
