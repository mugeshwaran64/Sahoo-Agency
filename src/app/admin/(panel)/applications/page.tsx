import { requireAdmin } from '@/lib/admin-auth';
import type { Application } from '@/lib/types';
import { setApplicationStatus } from '../../actions';

const ST = ['new', 'shortlisted', 'rejected', 'hired'];

export default async function Applications() {
  const { db } = await requireAdmin();
  const { data } = await db.from('applications').select('*').order('created_at', { ascending: false }).limit(300);
  const apps = (data || []) as Application[];
  const links = await Promise.all(apps.map(async (a) => a.resume_path
    ? (await db.storage.from('resumes').createSignedUrl(a.resume_path, 3600)).data?.signedUrl ?? null : null));
  return (
    <>
      <div className="ad-top"><div><h1>Applications</h1><p>People who applied from the Careers page.</p></div></div>
      <div className="card">
        {apps.length ? (
          <table className="tbl">
            <thead><tr><th>Applicant</th><th>Role</th><th>Links</th><th>Status</th></tr></thead>
            <tbody>{apps.map((a, i) => (
              <tr key={a.id}>
                <td><b>{a.name}</b><small>{a.email}{a.phone ? ` · ${a.phone}` : ''}</small><small>{new Date(a.created_at).toLocaleDateString('en-IN', { dateStyle: 'medium' })}</small>
                  {a.message && <small style={{ color: 'var(--ink)', marginTop: 6, maxWidth: 380, whiteSpace: 'pre-wrap' }}>{a.message}</small>}</td>
                <td>{a.job_title || 'Open application'}</td>
                <td><div className="row-acts">
                  {links[i] && <a className="btn sm red" href={links[i]!} target="_blank" rel="noopener">Resume</a>}
                  {a.portfolio && <a className="btn sm ghost" href={a.portfolio} target="_blank" rel="noopener noreferrer">Portfolio</a>}
                  <a className="btn sm ghost" href={`mailto:${a.email}`}>Email</a>
                </div></td>
                <td><form action={async (fd) => { 'use server'; await setApplicationStatus(a.id, String(fd.get('status'))); }} style={{ display: 'flex', gap: 6 }}>
                  <span className="fld"><select name="status" defaultValue={a.status}>{ST.map((s) => <option key={s}>{s}</option>)}</select></span><button className="btn sm">Save</button>
                </form></td>
              </tr>
            ))}</tbody>
          </table>
        ) : <div className="empty"><b>No applications yet</b>Applications from /careers show up here with their resumes.</div>}
      </div>
    </>
  );
}
