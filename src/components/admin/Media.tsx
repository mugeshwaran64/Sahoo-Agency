'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { listMedia, uploadMedia, deleteMedia } from '@/app/admin/actions';
import type { MediaFile } from '@/lib/types';

const FOLDERS: Record<string, string> = {
  library: 'Uploads', pages: 'Pages', projects: 'Projects', themes: 'Themes', reviews: 'Testimonials', brand: 'Brand', seo: 'Share images', insta_posts: 'Instagram',
};
const kb = (n: number) => (n > 1048576 ? `${(n / 1048576).toFixed(1)} MB` : `${Math.max(1, Math.round(n / 1024))} KB`);

/** Upload many files (one request each, so big batches never hit the size limit). */
function useUploader(onDone: (urls: string[]) => void) {
  const [busy, setBusy] = useState<{ done: number; total: number } | null>(null);
  const [err, setErr] = useState('');
  const run = useCallback(async (files: FileList | File[]) => {
    const list = [...files].filter((f) => f.type.startsWith('image/'));
    if (!list.length) return;
    setErr(''); setBusy({ done: 0, total: list.length });
    const urls: string[] = [];
    for (let i = 0; i < list.length; i++) {
      const fd = new FormData(); fd.append('file', list[i]);
      const r = await uploadMedia(fd);
      if (r.url) urls.push(r.url); else setErr(`${list[i].name}: ${r.error}`);
      setBusy({ done: i + 1, total: list.length });
    }
    setBusy(null); onDone(urls);
  }, [onDone]);
  return { busy, err, run };
}

function Drop({ onFiles, busy, compact }: { onFiles: (f: FileList) => void; busy: { done: number; total: number } | null; compact?: boolean }) {
  const [over, setOver] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  return (
    <div className={`md-drop${over ? ' over' : ''}${compact ? ' compact' : ''}`}
      onDragOver={(e) => { e.preventDefault(); setOver(true); }} onDragLeave={() => setOver(false)}
      onDrop={(e) => { e.preventDefault(); setOver(false); if (e.dataTransfer.files.length) onFiles(e.dataTransfer.files); }}
      onClick={() => input.current?.click()} role="button" tabIndex={0} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') input.current?.click(); }}>
      <input ref={input} type="file" accept="image/*" multiple hidden onChange={(e) => { if (e.target.files?.length) onFiles(e.target.files); e.target.value = ''; }} />
      {busy ? (
        <><b>Uploading {busy.done} / {busy.total}…</b><div className="md-prog"><i style={{ width: `${(busy.done / busy.total) * 100}%` }} /></div></>
      ) : (
        <><span className="md-ic" aria-hidden="true">↑</span><b>Drop images here or click to upload</b><small>PNG, JPG, WebP, SVG · up to 8 MB each · select many at once</small></>
      )}
    </div>
  );
}

function Grid({ files, onPick, onDelete, picked }: { files: MediaFile[]; onPick?: (f: MediaFile) => void; onDelete?: (f: MediaFile) => void; picked?: string }) {
  const [copied, setCopied] = useState('');
  if (!files.length) return <div className="empty"><b>No images yet</b>Upload your first image above.</div>;
  return (
    <div className="md-grid">
      {files.map((f) => (
        <figure key={f.path} className={`md-item${picked === f.url ? ' on' : ''}`}>
          <button type="button" className="md-thumb" onClick={() => onPick?.(f)} title={onPick ? 'Use this image' : f.name}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={f.url} alt="" loading="lazy" decoding="async" />
            {onPick && <span className="md-use">Use image</span>}
          </button>
          <figcaption>
            <span title={f.name}>{f.name}</span>
            <small>{FOLDERS[f.folder] || f.folder}{f.size ? ` · ${kb(f.size)}` : ''}</small>
            {onDelete && (
              <div className="md-acts">
                <button type="button" onClick={() => { navigator.clipboard?.writeText(f.url); setCopied(f.path); setTimeout(() => setCopied(''), 1500); }}>{copied === f.path ? 'Copied ✓' : 'Copy link'}</button>
                <button type="button" className="del" onClick={() => onDelete(f)}>Delete</button>
              </div>
            )}
          </figcaption>
        </figure>
      ))}
    </div>
  );
}

function Filters({ q, setQ, folder, setFolder, files }: { q: string; setQ: (v: string) => void; folder: string; setFolder: (v: string) => void; files: MediaFile[] }) {
  const used = [...new Set(files.map((f) => f.folder))];
  return (
    <div className="md-filters">
      <input type="search" placeholder="Search images…" value={q} onChange={(e) => setQ(e.target.value)} />
      <div className="md-chips">
        <button type="button" className={folder === '' ? 'on' : ''} onClick={() => setFolder('')}>All ({files.length})</button>
        {used.map((f) => <button key={f} type="button" className={folder === f ? 'on' : ''} onClick={() => setFolder(f)}>{FOLDERS[f] || f}</button>)}
      </div>
    </div>
  );
}
const filterFiles = (files: MediaFile[], q: string, folder: string) =>
  files.filter((f) => (!folder || f.folder === folder) && (!q || f.name.toLowerCase().includes(q.toLowerCase())));

/** Full page: /admin/media */
export function MediaLibrary({ initial }: { initial: MediaFile[] }) {
  const [files, setFiles] = useState(initial);
  const [q, setQ] = useState(''); const [folder, setFolder] = useState('');
  const reload = useCallback(async () => setFiles(await listMedia()), []);
  const up = useUploader(useCallback(() => { reload(); }, [reload]));
  return (
    <div className="md">
      <Drop onFiles={up.run} busy={up.busy} />
      {up.err && <div className="flash bad">{up.err}</div>}
      <Filters q={q} setQ={setQ} folder={folder} setFolder={setFolder} files={files} />
      <Grid files={filterFiles(files, q, folder)} onDelete={async (f) => {
        if (!confirm('Delete this image? Pages using it will show a broken image.')) return;
        setFiles((x) => x.filter((y) => y.path !== f.path)); await deleteMedia(f.path);
      }} />
    </div>
  );
}

/** Modal picker used by every image field. */
export function MediaPicker({ open, onClose, onPick, current }: { open: boolean; onClose: () => void; onPick: (url: string) => void; current?: string }) {
  const [files, setFiles] = useState<MediaFile[] | null>(null);
  const [q, setQ] = useState(''); const [folder, setFolder] = useState('');
  useEffect(() => { if (open && !files) listMedia().then(setFiles); }, [open, files]);
  useEffect(() => {
    if (!open) return;
    const k = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', k); document.documentElement.style.overflow = 'hidden';
    return () => { document.removeEventListener('keydown', k); document.documentElement.style.overflow = ''; };
  }, [open, onClose]);
  const up = useUploader(useCallback((urls: string[]) => {
    listMedia().then(setFiles);
    if (urls.length === 1) { onPick(urls[0]); onClose(); }
  }, [onPick, onClose]));
  if (!open) return null;
  return createPortal(
    <div className="ad md-modal" role="dialog" aria-modal="true" aria-label="Choose an image" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="md-sheet">
        <div className="md-head"><b>Choose an image</b><button type="button" className="md-x" onClick={onClose} aria-label="Close">✕</button></div>
        <div className="md-body">
          <Drop onFiles={up.run} busy={up.busy} compact />
          {up.err && <div className="flash bad">{up.err}</div>}
          {files ? (<>
            <Filters q={q} setQ={setQ} folder={folder} setFolder={setFolder} files={files} />
            <Grid files={filterFiles(files, q, folder)} picked={current} onPick={(f) => { onPick(f.url); onClose(); }} />
          </>) : <div className="skl"><i /><i /></div>}
        </div>
      </div>
    </div>,
    document.body,
  );
}

/** Image input with preview + "Choose from library". The value is submitted under `name`. */
export function ImageField({ name, value, fallback, onChange }: { name: string; value: string; fallback?: string; onChange?: (v: string) => void }) {
  const [own, setOwn] = useState(value);
  const v = onChange ? value : own; // controlled when the parent tracks the value
  const [open, setOpen] = useState(false);
  const set = (x: string) => { setOwn(x); onChange?.(x); };
  const close = useCallback(() => setOpen(false), []);
  const src = v || fallback || '';
  return (
    <div className="imgf">
      <button type="button" className="imgf-prev" onClick={() => setOpen(true)} title="Choose image">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {src ? <img src={src} alt="" /> : <span>No image</span>}
      </button>
      <div className="imgf-r">
        <div className="imgf-btns">
          <button type="button" className="btn sm" onClick={() => setOpen(true)}>Choose from library</button>
          {v && v !== fallback && <button type="button" className="btn sm ghost" onClick={() => set(fallback || '')}>{fallback ? 'Use original' : 'Remove'}</button>}
        </div>
        <input name={name} value={v} onChange={(e) => set(e.target.value)} placeholder="…or paste an image link" spellCheck={false} />
      </div>
      <MediaPicker open={open} onClose={close} onPick={set} current={v} />
    </div>
  );
}
