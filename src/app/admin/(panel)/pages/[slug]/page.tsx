import Link from 'next/link';
import { notFound } from 'next/navigation';
import { requireAdmin } from '@/lib/admin-auth';
import { EDIT_PAGES } from '@/lib/edit-pages';
import { editorFields } from '@/lib/content-edit';
import { savePage, resetPage } from '../../../actions';
import PageEditor, { type EditorGroup } from '@/components/admin/PageEditor';

const TAG: Record<string, string> = {
  h1: 'Main heading', h2: 'Heading', h3: 'Sub-heading', h4: 'Sub-heading', p: 'Paragraph', li: 'List item', a: 'Link / button', button: 'Button',
  em: 'Highlighted words', b: 'Bold text', strong: 'Bold text', small: 'Small text', span: 'Label', label: 'Form label', option: 'Dropdown option',
  summary: 'Question', blockquote: 'Quote', figcaption: 'Caption', dt: 'Term', dd: 'Detail', td: 'Table cell', th: 'Table heading', img: 'Image',
  div: 'Text', i: 'Label',
};

export default async function EditPageView({ params, searchParams }: { params: Promise<{ slug: string }>; searchParams: Promise<{ saved?: string; reset?: string; err?: string }> }) {
  const { slug } = await params; const sp = await searchParams;
  const path = slug === 'home' ? '/' : slug === 'global' ? '*' : `/${slug}`;
  const page = EDIT_PAGES.find((p) => p.path === path);
  if (!page) notFound();
  const { db } = await requireAdmin();
  const [{ data: row }, { data: seo }] = await Promise.all([
    db.from('settings').select('data').eq('id', 1).maybeSingle(),
    path === '*' ? Promise.resolve({ data: null }) : db.from('page_seo').select('*').eq('path', path).maybeSingle(),
  ]);
  const edits = (((row?.data as any)?.content || {})[path] || {}) as Record<string, string>;
  const site = ((row?.data as any)?.site_url as string) || process.env.NEXT_PUBLIC_SITE_URL || '';
  const urls = ((row?.data as any)?.urls || {}) as Record<string, string>;
  const hidden = ((row?.data as any)?.noindex || []) as string[];
  const live = urls[path] || path;

  const groups: EditorGroup[] = [];
  const add = (g: string) => { let x = groups.find((y) => y.name === g); if (!x) { x = { name: g, fields: [] }; groups.push(x); } return x; };
  if (page.html) {
    const fields = editorFields(page.html);
    // real photos first, together in one place; then the text, section by section
    const photos = fields.filter((f) => f.kind === 'image');
    if (photos.length) add('Photos on this page').fields.push(...photos.map((f, i) => ({
      key: f.key, label: `Photo ${i + 1} · ${f.group}`, kind: f.kind, dflt: f.value, value: edits[f.key] ?? f.value, long: false,
    })));
    for (const f of fields.filter((x) => x.kind === 'text')) {
      add(f.group).fields.push({ key: f.key, label: TAG[f.tag] || 'Text', kind: f.kind, dflt: f.value, value: edits[f.key] ?? f.value, long: f.value.length > 90 });
    }
  }
  for (const x of page.extras) add(x.group).fields.push({ key: x.key, label: x.label, kind: 'text', dflt: x.value, value: edits[x.key] ?? x.value, long: !!x.long });

  const save = savePage.bind(null, path);
  const reset = resetPage.bind(null, path);
  return (
    <>
      <div className="ad-top">
        <div><Link href="/admin/pages" className="ad-back">← All pages</Link><h1>{page.label}</h1><p>{page.hint}</p></div>
        {path !== '*' && <a className="btn ghost" href={live} target="_blank" rel="noopener">View page ↗</a>}
      </div>
      {sp.saved && <div className="flash">Saved. The live page is updated now. Refresh it to see the changes.</div>}
      {sp.err === 'url' && <div className="flash bad">That URL is already used by another page or is reserved. Pick a different one.</div>}
      {sp.reset && <div className="flash">All text and images on this page are back to the original.</div>}
      <PageEditor
        save={save} reset={reset} groups={groups} editedCount={Object.keys(edits).length}
        seo={path === '*' ? null : {
          title: (seo as any)?.title || '', description: (seo as any)?.description || '', og: (seo as any)?.og_image || '',
          dTitle: page.seo.title, dDescription: page.seo.description, site: site.replace(/\/$/, '').replace(/^https?:\/\//, ''),
          handle: path === '/' ? null : live.slice(1), dHandle: path.slice(1), noindex: hidden.includes(path),
        }}
      />
    </>
  );
}
