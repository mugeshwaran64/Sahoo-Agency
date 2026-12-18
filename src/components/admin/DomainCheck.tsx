'use client';
import { useState, useTransition } from 'react';
import { checkDomain } from '@/app/admin/actions';

type Res = Awaited<ReturnType<typeof checkDomain>>;

export default function DomainCheck({ initial }: { initial: string }) {
  const [d, setD] = useState(initial);
  const [res, setRes] = useState<Res | null>(null);
  const [pending, start] = useTransition();
  const run = () => start(async () => setRes(await checkDomain(d)));
  const root = (res?.domain || d || 'yourdomain.com').replace(/^www\./, '');
  return (
    <>
      <div className="dm-records">
        <table className="tbl dm-tbl">
          <thead><tr><th>Type</th><th>Name / Host</th><th>Value / Points to</th><th>Status</th></tr></thead>
          <tbody>
            <tr><td><b>A</b></td><td><code>@</code></td><td><code>76.76.21.21</code></td>
              <td>{res ? <span className={`pill ${res.apexOk ? 'on' : 'new'}`}>{res.apexOk ? 'Connected' : res.apex.length ? `Points to ${res.apex[0]}` : 'Not found'}</span> : <span className="pill">Not checked</span>}</td></tr>
            <tr><td><b>CNAME</b></td><td><code>www</code></td><td><code>cname.vercel-dns.com</code></td>
              <td>{res ? <span className={`pill ${res.wwwOk ? 'on' : 'new'}`}>{res.wwwOk ? 'Connected' : res.www.length ? `Points to ${res.www[0]}` : 'Not found'}</span> : <span className="pill">Not checked</span>}</td></tr>
          </tbody>
        </table>
      </div>
      <div className="dm-check">
        <input value={d} onChange={(e) => setD(e.target.value)} placeholder="yourdomain.com" spellCheck={false} />
        <button type="button" className="btn" onClick={run} disabled={pending || !d}>{pending ? 'Checking…' : 'Check DNS'}</button>
      </div>
      {res && (res.apexOk && res.wwwOk
        ? <div className="flash">{root} points to your website. Now save it below as your main domain.</div>
        : <div className="flash warn">Not connected yet. DNS changes can take 10 minutes to a few hours. Remove any old A / CNAME records for @ and www first.</div>)}
    </>
  );
}
