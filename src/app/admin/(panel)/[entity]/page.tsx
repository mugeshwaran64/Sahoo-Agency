import Link from 'next/link';
import { notFound } from 'next/navigation';
import { requireAdmin } from '@/lib/admin-auth';
import { ENTITIES, SITE_PATHS } from '@/lib/admin-config';
import { togglePublished } from '../../actions';

export default async function EntityList({ params, searchParams }: { params: Promise<{ entity: string }>; searchParams: Promise<{ saved?: string; deleted?: string }> }) {
  const { entity } = await params; const sp = await searchParams;
  const ent = ENTITIES[entity];
  if (!ent) notFound();
  const { db } = await requireAdmin();
  const { data } = await db.from(ent.table).select('*').order(ent.order || 'created_at', { ascending: true });
  const rows = (data || []) as any[];
  const pk = ent.pk || 'id';
  const missing = entity === 'seo' ? SITE_PATHS.filter((p) => !rows.some((r) => r.path === p)) : [];

  return (
    <>
      <div className="ad-top"><div><h1>{ent.label}</h1><p>{rows.length} {ent.singular}{rows.length === 1 ? '' : 's'}</p></div>
        <Link className="btn red" href={`/admin/${entity}/new`}>+ Add {ent.singular}</Link></div>
      {sp.saved && <div className="flash">Saved. The website updates within a few seconds.</div>}
      {sp.deleted && <div className="flash">Deleted.</div>}
      {entity === 'seo' && missing.length > 0 && (
        <div className="flash warn">Pages using default SEO: {missing.map((p) => <Link key={p} href={`/admin/seo/new?path=${encodeURIComponent(p)}`} style={{ textDecoration: 'underline', marginRight: 10 }}>{p}</Link>)}</div>
      )}
      <div className="card rows">
        {rows.length ? rows.map((r) => (
          <div className="row" key={r[pk]}>
            {ent.list.image !== undefined && (/* eslint-disable-next-line @next/next/no-img-element */
              <img className="th" src={r[ent.list.image] || '/icon.svg'} alt="" style={r[ent.list.image] ? undefined : { opacity: .2, objectFit: 'contain' }} />)}
            <div className="ti"><b>{r[ent.list.title]}</b><small>{ent.list.sub ? r[ent.list.sub] : ''}</small></div>
            {'published' in r && (
              <form action={async () => { 'use server'; await togglePublished(entity, r.id, !r.published); }}>
                <button className={`pill ${r.published ? 'on' : 'off'}`} title="Click to toggle">{r.published ? 'Live' : 'Hidden'}</button>
              </form>
            )}
            <Link className="btn sm ghost" href={`/admin/${entity}/${encodeURIComponent(r[pk])}`}>Edit</Link>
          </div>
        )) : <div className="empty"><b>Nothing here yet</b>Add your first {ent.singular}.</div>}
      </div>
    </>
  );
}
