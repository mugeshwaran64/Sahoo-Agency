'use client';
import { useMemo, useState } from 'react';
import { useFormStatus } from 'react-dom';
import { ImageField } from './Media';

export type EditorField = { key: string; label: string; kind: 'text' | 'image'; dflt: string; value: string; long: boolean };
export type EditorGroup = { name: string; fields: EditorField[] };
type Seo = { title: string; description: string; og: string; dTitle: string; dDescription: string; site: string; handle: string | null; dHandle: string; noindex: boolean };

function SaveBtn() {
  const { pending } = useFormStatus();
  return <button className="btn red" type="submit" disabled={pending}>{pending ? 'Saving…' : 'Save & publish'}</button>;
}

function Count({ n, min, max }: { n: number; min: number; max: number }) {
  const cls = n === 0 ? '' : n < min ? 'warn' : n > max ? 'bad' : 'ok';
  return <span className={`cnt ${cls}`}>{n} / {max}</span>;
}

export default function PageEditor({ save, reset, groups, seo, editedCount }: {
  save: (fd: FormData) => Promise<void>; reset: () => Promise<void>; groups: EditorGroup[]; seo: Seo | null; editedCount: number;
}) {
  const [q, setQ] = useState('');
  const [vals, setVals] = useState<Record<string, string>>(() => Object.fromEntries(groups.flatMap((g) => g.fields.map((f) => [f.key, f.value]))));
  const [title, setTitle] = useState(seo?.title || seo?.dTitle || '');
  const [desc, setDesc] = useState(seo?.description || seo?.dDescription || '');
  const [dirty, setDirty] = useState(false);
  const [handle, setHandle] = useState(seo?.handle ?? '');
  const cleanHandle = handle.toLowerCase().replace(/[^a-z0-9/-]+/g, '-').replace(/-+/g, '-').replace(/^[/-]+|[/-]+$/g, '');
  const [onlyEdited, setOnlyEdited] = useState(false);

  const dflt = useMemo(() => Object.fromEntries(groups.flatMap((g) => g.fields.map((f) => [f.key, f.dflt]))), [groups]);
  const isEdited = (k: string) => (vals[k] ?? '').trim() !== (dflt[k] ?? '').trim();
  const set = (k: string, v: string) => { setVals((o) => ({ ...o, [k]: v })); setDirty(true); };
  const needle = q.trim().toLowerCase();
  const shown = groups.map((g) => ({
    ...g,
    fields: g.fields.filter((f) => (!onlyEdited || isEdited(f.key)) && (!needle || (vals[f.key] || '').toLowerCase().includes(needle) || f.dflt.toLowerCase().includes(needle) || f.label.toLowerCase().includes(needle))),
  })).filter((g) => g.fields.length);
  const total = groups.reduce((n, g) => n + g.fields.length, 0);
  const edited = Object.keys(vals).filter(isEdited).length;

  return (
    <form action={save} className="pe" onChange={() => setDirty(true)}>
      {seo && (
        <section className="card pe-seo">
          <div className="pe-seo-f">
            <h2>Google listing</h2>
            <p className="muted">What people see on Google and when the link is shared on WhatsApp, Instagram or LinkedIn.</p>
            <label className="fld"><span>SEO title <Count n={title.length} min={30} max={60} /></span>
              <input name="seo_title" value={title} onChange={(e) => setTitle(e.target.value)} placeholder={seo.dTitle} /></label>
            <label className="fld"><span>Meta description <Count n={desc.length} min={110} max={160} /></span>
              <textarea name="seo_description" rows={3} value={desc} onChange={(e) => setDesc(e.target.value)} placeholder={seo.dDescription} /></label>
            {seo.handle !== null && (
              <label className="fld"><span>URL handle {cleanHandle !== seo.dHandle && cleanHandle && <em className="cnt warn">old URL redirects here (301)</em>}</span>
                <div className="pe-url"><span>{seo.site}/</span><input name="seo_handle" value={handle} onChange={(e) => setHandle(e.target.value)} placeholder={seo.dHandle} spellCheck={false} /></div>
                <small>Short, lowercase, words joined with - (e.g. shopify-development-services). Changing it keeps your Google ranking: the old link redirects automatically.</small>
              </label>
            )}
            <label className="chk pe-noindex"><input type="checkbox" name="seo_noindex" defaultChecked={seo.noindex} /> Hide this page from Google (noindex)</label>
            <div className="fld"><span>Share image (1200×630)</span>
              <ImageField name="seo_og" value={seo.og} fallback="/og.png" />
            </div>
          </div>
          <div className="serp" aria-label="Google preview">
            <small>Google preview</small>
            <div className="serp-url">{seo.site}{seo.handle === null ? '' : ` › ${(cleanHandle || seo.dHandle).split('/').join(' › ')}`}</div>
            <div className="serp-t">{(title || seo.dTitle).slice(0, 65)}{(title || seo.dTitle).length > 65 ? '…' : ''}</div>
            <div className="serp-d">{(desc || seo.dDescription).slice(0, 160)}{(desc || seo.dDescription).length > 160 ? '…' : ''}</div>
          </div>
        </section>
      )}

      {total > 0 && (
        <div className="pe-bar card">
          <input className="pe-q" type="search" placeholder={`Search ${total} fields…`} value={q} onChange={(e) => setQ(e.target.value)} />
          <label className="pe-only"><input type="checkbox" checked={onlyEdited} onChange={(e) => setOnlyEdited(e.target.checked)} /> Edited only ({edited})</label>
        </div>
      )}

      {shown.map((g, gi) => (
        <details key={g.name + gi} className="card pe-g" open={!!needle || onlyEdited || gi < 2}>
          <summary><b>{g.name}</b><span>{g.fields.filter((f) => isEdited(f.key)).length ? `${g.fields.filter((f) => isEdited(f.key)).length} edited · ` : ''}{g.fields.length} fields</span></summary>
          <div className="pe-fields">
            {g.fields.map((f) => {
              const ed = isEdited(f.key);
              return (
                <div key={f.key} className={`pe-f${ed ? ' ed' : ''}${f.kind === 'image' ? ' img' : ''}`}>
                  <div className="pe-f-h"><span>{f.label}</span>
                    {ed && <button type="button" className="pe-reset" onClick={() => set(f.key, f.dflt)}>Undo</button>}</div>
                  {f.kind === 'image' ? (
                    <ImageField name={`f:${f.key}`} value={vals[f.key]} fallback={f.dflt} onChange={(v) => set(f.key, v)} />
                  ) : f.long || (vals[f.key] || '').length > 90 ? (
                    <textarea name={`f:${f.key}`} rows={Math.min(8, Math.max(2, Math.ceil((vals[f.key] || '').length / 80) + (vals[f.key] || '').split('\n').length - 1))} value={vals[f.key]} onChange={(e) => set(f.key, e.target.value)} />
                  ) : (
                    <input name={`f:${f.key}`} value={vals[f.key]} onChange={(e) => set(f.key, e.target.value)} />
                  )}
                  {ed && <small className="pe-was">Original: {f.dflt || '(empty)'}</small>}
                </div>
              );
            })}
          </div>
        </details>
      ))}
      {/* hidden inputs keep filtered-out fields in the form so a search never resets them */}
      {groups.flatMap((g) => g.fields).filter((f) => f.kind === 'text' && !shown.some((g) => g.fields.some((x) => x.key === f.key)))
        .map((f) => <input key={f.key} type="hidden" name={`f:${f.key}`} value={vals[f.key]} />)}
      {groups.flatMap((g) => g.fields).filter((f) => f.kind === 'image' && !shown.some((g) => g.fields.some((x) => x.key === f.key)))
        .map((f) => <input key={f.key} type="hidden" name={`f:${f.key}`} value={vals[f.key]} />)}
      {needle && !shown.length && <div className="card empty"><b>No match</b>Try another word.</div>}

      <div className={`pe-save${dirty ? ' dirty' : ''}`}>
        <span>{dirty ? 'You have unsaved changes' : `${editedCount} field${editedCount === 1 ? '' : 's'} changed from the original`}</span>
        <div className="pe-save-a">
          {editedCount > 0 && <button type="submit" formAction={reset} className="btn ghost sm" formNoValidate onClick={(e) => { if (!confirm('Put every text and image on this page back to the original?')) e.preventDefault(); }}>Reset page</button>}
          <SaveBtn />
        </div>
      </div>
    </form>
  );
}
