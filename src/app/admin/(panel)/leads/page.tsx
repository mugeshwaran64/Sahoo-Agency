import Link from 'next/link';
import { requireAdmin } from '@/lib/admin-auth';
import type { Lead } from '@/lib/types';
import { deleteLead, setLeadStatus } from '../../actions';

const STATUSES = ['new', 'contacted', 'won', 'lost'] as const;

export default async function Leads({ searchParams }: { searchParams: Promise<{ s?: string; q?: string }> }) {
  const { s, q } = await searchParams;
  const { db } = await requireAdmin();
  let query = db.from('leads').select('*').order('created_at', { ascending: false }).limit(300);
  if (s && STATUSES.includes(s as any)) query = query.eq('status', s);
  if (q) query = query.or(`name.ilike.%${q.replace(/[%,()]/g, '')}%,phone.ilike.%${q.replace(/[%,()]/g, '')}%,email.ilike.%${q.replace(/[%,()]/g, '')}%`);
  const { data } = await query;
  const leads = (data || []) as Lead[];
  const wa = (p: string, n: string) => `https://wa.me/${p.replace(/\D/g, '').replace(/^0/, '91')}?text=${encodeURIComponent(`Hi ${n}, thanks for reaching out to SAHOO Ventures!`)}`;

  return (
    <>
      <div className="ad-top"><div><h1>Leads</h1><p>Every contact form submission from the website.</p></div>{/* eslint-disable-next-line @next/next/no-html-link-for-pages -- file download, not a page */}
        <a className="btn ghost" href="/admin/leads/export" download>Export CSV</a></div>
      <form className="card" style={{ display: 'flex', flexWrap: 'wrap', gap: 10, padding: 12, marginBottom: 14, alignItems: 'center' }}>
        <Link className={`btn sm ${!s ? '' : 'ghost'}`} href="/admin/leads">All</Link>
        {STATUSES.map((st) => <Link key={st} className={`btn sm ${s === st ? '' : 'ghost'}`} href={`/admin/leads?s=${st}`} style={{ textTransform: 'capitalize' }}>{st}</Link>)}
        <span className="fld" style={{ marginLeft: 'auto', minWidth: 220 }}><input name="q" defaultValue={q} placeholder="Search name, phone, email" /></span>
      </form>
      <div className="card">
        {leads.length ? (
          <table className="tbl">
            <thead><tr><th>Lead</th><th>Need</th><th>Message</th><th>Status</th><th /></tr></thead>
            <tbody>
              {leads.map((l) => (
                <tr key={l.id}>
                  <td><b>{l.name}</b><small>{l.phone}{l.email ? ` · ${l.email}` : ''}</small><small>{new Date(l.created_at).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}</small></td>
                  <td>{l.service || '—'}</td>
                  <td style={{ maxWidth: 320 }}><small style={{ color: 'var(--ink)', whiteSpace: 'pre-wrap' }}>{l.message || '—'}</small></td>
                  <td>
                    <form action={async (fd) => { 'use server'; await setLeadStatus(l.id, String(fd.get('status'))); }} style={{ display: 'flex', gap: 6 }}>
                      <span className="fld"><select name="status" defaultValue={l.status}>{STATUSES.map((st) => <option key={st} value={st}>{st}</option>)}</select></span>
                      <button className="btn sm">Save</button>
                    </form>
                  </td>
                  <td>
                    <div className="row-acts">
                      <a className="btn sm red" href={wa(l.phone, l.name)} target="_blank" rel="noopener">WhatsApp</a>
                      <a className="btn sm ghost" href={`tel:${l.phone}`}>Call</a>
                      {l.email && <a className="btn sm ghost" href={`mailto:${l.email}`}>Email</a>}
                      <form action={async () => { 'use server'; await deleteLead(l.id); }}><button className="btn sm danger" title="Delete">✕</button></form>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : <div className="empty"><b>No leads here</b>When someone fills the contact form, it shows up here instantly.</div>}
      </div>
    </>
  );
}
