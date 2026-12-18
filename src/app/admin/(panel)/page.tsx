import Link from 'next/link';
import { requireAdmin } from '@/lib/admin-auth';
import type { Lead } from '@/lib/types';
import { getSettings } from '@/lib/data';
import { EDIT_PAGES, slugOf } from '@/lib/edit-pages';

export default async function Dashboard() {
  const { db } = await requireAdmin();
  const since = new Date(Date.now() - 30 * 864e5).toISOString();
  const count = (t: string, f?: (q: any) => any) => { let q = db.from(t).select('id', { count: 'exact', head: true }); if (f) q = f(q); return q; };
  const [l30, lNew, won, apps, projects, themes, reviews, jobs, recent] = await Promise.all([
    count('leads', (q) => q.gte('created_at', since)), count('leads', (q) => q.eq('status', 'new')), count('leads', (q) => q.eq('status', 'won')),
    count('applications', (q) => q.eq('status', 'new')), count('projects'), count('themes'), count('reviews', (q) => q.eq('published', true)), count('jobs', (q) => q.eq('published', true)),
    db.from('leads').select('*').order('created_at', { ascending: false }).limit(6),
  ]);
  const [st, seoRows] = await Promise.all([getSettings(), db.from('page_seo').select('path')]);
  const seoSet = new Set((seoRows.data || []).map((r: any) => r.path));
  const services = await db.from('leads').select('service').gte('created_at', since);
  const bySvc = Object.entries((services.data || []).reduce<Record<string, number>>((a, r: any) => { const k = r.service || 'Other'; a[k] = (a[k] || 0) + 1; return a; }, {}))
    .sort((a, b) => b[1] - a[1]).slice(0, 5);
  const max = Math.max(1, ...bySvc.map(([, n]) => n));

  return (
    <>
      <div className="ad-top"><div><h1>Dashboard</h1><p>Your website at a glance, last 30 days.</p></div><Link className="btn red" href="/admin/leads">Open leads</Link></div>
      <div className="stats">
        <div className="card stat hl"><span>New leads (30 days)</span><b>{l30.count ?? 0}</b></div>
        <div className="card stat"><span>Waiting for reply</span><b>{lNew.count ?? 0}</b></div>
        <div className="card stat"><span>Won</span><b>{won.count ?? 0}</b></div>
        <div className="card stat"><span>New applications</span><b>{apps.count ?? 0}</b></div>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1.5fr) minmax(0,1fr)', gap: 16 }} className="dash-grid">
        <div className="card">
          <div className="row" style={{ justifyContent: 'space-between' }}><b>Latest leads</b><Link className="btn ghost sm" href="/admin/leads">All leads</Link></div>
          {(recent.data as Lead[] | null)?.length ? (recent.data as Lead[]).map((l) => (
            <div className="row" key={l.id}><div className="ti"><b>{l.name}</b><small>{l.service || '—'} · {new Date(l.created_at).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}</small></div><span className={`pill ${l.status}`}>{l.status}</span></div>
          )) : <div className="empty"><b>No leads yet</b>New contact form submissions appear here.</div>}
        </div>
        <div style={{ display: 'grid', gap: 16, alignContent: 'start' }}>
          <div className="card" style={{ padding: 20 }}>
            <b>What people ask for</b>
            <div style={{ display: 'grid', gap: 10, marginTop: 14 }}>
              {bySvc.length ? bySvc.map(([k, n]) => (
                <div key={k}><div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13 }}><span>{k}</span><b>{n}</b></div>
                  <div style={{ height: 6, borderRadius: 4, background: '#F1EEED', marginTop: 4 }}><div style={{ width: `${(n / max) * 100}%`, height: '100%', borderRadius: 4, background: 'var(--red)' }} /></div></div>
              )) : <small style={{ color: 'var(--muted)' }}>No data yet.</small>}
            </div>
          </div>
          <div className="card" style={{ padding: 20 }}>
            <b>Google &amp; tracking</b>
            <div className="gcheck">
              {([['Search Console', st.gsc_verification], ['Google Analytics 4', st.ga_id], ['Tag Manager (optional)', st.gtm_id], ['Meta Pixel', st.meta_pixel_id]] as [string, string | null][]).map(([k, v]) => (
                <Link key={k} href="/admin/settings"><span>{k}</span><i className={v ? 'on' : ''}>{v ? 'Connected' : 'Add ID'}</i></Link>
              ))}
              <a href="/sitemap.xml" target="_blank" rel="noopener"><span>Sitemap for Google</span><i className="on">Live ↗</i></a>
              <Link href="/admin/pages"><span>Pages with custom SEO</span><i className={seoSet.size ? 'on' : ''}>{seoSet.size} / {EDIT_PAGES.length - 1}</i></Link>
            </div>
          </div>
          <div className="card" style={{ padding: 20 }}>
            <b>Edit a page</b>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 12 }}>
              {EDIT_PAGES.map((p) => <Link key={p.path} className="btn ghost sm" href={`/admin/pages/${slugOf(p.path)}`}>{p.label}</Link>)}
            </div>
          </div>
          <div className="card" style={{ padding: 20, display: 'grid', gap: 8 }}>
            <b>Website content</b>
            {[['Projects', projects.count, '/admin/projects'], ['Themes', themes.count, '/admin/themes'], ['Live testimonials', reviews.count, '/admin/reviews'], ['Open jobs', jobs.count, '/admin/jobs']].map(([k, n, h]) => (
              <Link key={String(k)} href={String(h)} style={{ display: 'flex', justifyContent: 'space-between' }}><span>{k}</span><b>{n ?? 0}</b></Link>
            ))}
            {!reviews.count && <div className="flash warn" style={{ margin: '6px 0 0' }}>Add real testimonials: the reviews section stays hidden until you do.</div>}
          </div>
        </div>
      </div>
      <style>{`@media(max-width:980px){.dash-grid{grid-template-columns:1fr!important}}`}</style>
    </>
  );
}
