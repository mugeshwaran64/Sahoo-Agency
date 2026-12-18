import Link from 'next/link';
import { requireAdmin } from '@/lib/admin-auth';
import { EDIT_PAGES, slugOf } from '@/lib/edit-pages';
import { editorFields } from '@/lib/content-edit';

export default async function PagesList() {
  const { db } = await requireAdmin();
  const [{ data: row }, { data: seo }] = await Promise.all([
    db.from('settings').select('data').eq('id', 1).maybeSingle(),
    db.from('page_seo').select('path'),
  ]);
  const content = ((row?.data as any)?.content || {}) as Record<string, Record<string, string>>;
  const custom = new Set((seo || []).map((r: any) => r.path));
  const urls = ((row?.data as any)?.urls || {}) as Record<string, string>;
  const hidden = ((row?.data as any)?.noindex || []) as string[];

  return (
    <>
      <div className="ad-top"><div><h1>Pages</h1><p>Edit every word, image and Google listing, page by page.</p></div></div>
      <div className="pg-cards">
        {EDIT_PAGES.map((p) => {
          const total = (p.html ? editorFields(p.html).length : 0) + p.extras.length;
          const edited = Object.keys(content[p.path] || {}).length;
          return (
            <Link key={p.path} href={`/admin/pages/${slugOf(p.path)}`} className="card pg-card">
              <div className="pg-card-h">
                <b>{p.label}</b>
                <span className="pg-path">{p.path === '*' ? 'Every page' : urls[p.path] || p.path}</span>
              </div>
              <small>{p.hint}</small>
              <div className="pg-card-f">
                {total > 0 && <span className={`pill ${edited ? 'on' : ''}`}>{edited ? `${edited} edited` : `${total} fields`}</span>}
                {p.path !== '*' && <span className={`pill ${custom.has(p.path) ? 'on' : ''}`}>{custom.has(p.path) ? 'Custom SEO' : 'Default SEO'}</span>}
                {hidden.includes(p.path) && <span className="pill">Hidden from Google</span>}
                <span className="pg-go">Edit →</span>
              </div>
            </Link>
          );
        })}
      </div>
    </>
  );
}
