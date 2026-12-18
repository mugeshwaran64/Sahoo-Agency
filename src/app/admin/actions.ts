'use server';
import { revalidatePath, revalidateTag } from 'next/cache';
import { redirect } from 'next/navigation';
import { requireAdmin } from '@/lib/admin-auth';
import { ENTITIES } from '@/lib/admin-config';

const IMG = ['image/png', 'image/jpeg', 'image/webp', 'image/svg+xml', 'image/gif', 'image/x-icon', 'image/vnd.microsoft.icon'];

async function upload(db: Awaited<ReturnType<typeof requireAdmin>>['db'], file: File, folder: string) {
  if (!IMG.includes(file.type)) throw new Error('Images must be PNG, JPG, WebP, SVG, GIF or ICO.');
  if (file.size > 8 * 1024 * 1024) throw new Error('Images must be under 8 MB.');
  const ext = (file.name.split('.').pop() || 'png').toLowerCase().replace(/[^a-z0-9]/g, '');
  const base = file.name.replace(/\.[^.]+$/, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 48) || 'image';
  const path = `${folder}/${Date.now()}-${crypto.randomUUID().slice(0, 4)}-${base}.${ext}`;
  const { error } = await db.storage.from('media').upload(path, file, { contentType: file.type, cacheControl: '31536000' });
  if (error) throw new Error(error.message);
  return db.storage.from('media').getPublicUrl(path).data.publicUrl;
}

const refresh = () => revalidatePath('/', 'layout');

export async function saveRow(entityKey: string, id: string, fd: FormData) {
  const { db } = await requireAdmin();
  const ent = ENTITIES[entityKey];
  if (!ent) throw new Error('Unknown section');
  const row: Record<string, unknown> = {};
  for (const f of ent.fields) {
    const v = fd.get(f.name);
    if (f.type === 'bool') row[f.name] = v === 'on';
    else if (f.type === 'number') row[f.name] = Number(v) || 0;
    else if (f.type === 'image') {
      const file = fd.get(`${f.name}__file`);
      if (file instanceof File && file.size > 0) row[f.name] = await upload(db, file, ent.table);
      else row[f.name] = String(v || '').trim() || null;
    } else if (f.type === 'stores') {
      row[f.name] = String(v || '').split('\n').map((l) => l.split('|').map((x) => x.trim())).filter(([l]) => l)
        .map(([label, url]) => ({ label, url: url && /^https?:\/\//.test(url) ? url : url ? `https://${url}` : '' }));
    } else if (f.type === 'slug') row[f.name] = String(v || '').toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    else row[f.name] = String(v ?? '').trim() || (f.required ? '' : null);
    if (f.required && !row[f.name]) throw new Error(`${f.label} is required.`);
  }
  const pk = ent.pk || 'id';
  const q = id === 'new' ? db.from(ent.table).insert(row) : db.from(ent.table).update(row).eq(pk, id);
  const { error } = await q;
  if (error) throw new Error(error.message);
  refresh();
  redirect(`/admin/${entityKey}?saved=1`);
}

export async function deleteRow(entityKey: string, id: string) {
  const { db } = await requireAdmin();
  const ent = ENTITIES[entityKey];
  const { error } = await db.from(ent.table).delete().eq(ent.pk || 'id', id);
  if (error) throw new Error(error.message);
  refresh();
  redirect(`/admin/${entityKey}?deleted=1`);
}

export async function togglePublished(entityKey: string, id: string, published: boolean) {
  const { db } = await requireAdmin();
  await db.from(ENTITIES[entityKey].table).update({ published }).eq('id', id);
  refresh();
  revalidatePath(`/admin/${entityKey}`);
}

const SETTING_KEYS = ['brand_name', 'tagline', 'whatsapp', 'email', 'address', 'site_url', 'default_title', 'default_description',
  'instagram', 'linkedin', 'behance', 'facebook', 'youtube'] as const;

/* ---------- Google & marketing connections ---------- */
const MARKETING: Record<string, RegExp> = {
  gsc_verification: /^[A-Za-z0-9_-]{10,100}$/, ga_id: /^G-[A-Z0-9]{4,16}$/, gtm_id: /^GTM-[A-Z0-9]{4,12}$/,
  gads_id: /^AW-\d{6,14}$/, gads_lead_label: /^[A-Za-z0-9_-]{6,40}$/, meta_pixel_id: /^\d{8,20}$/,
  fb_domain_verification: /^[a-z0-9]{20,40}$/, bing_verification: /^[A-Za-z0-9]{16,64}$/, clarity_id: /^[a-z0-9]{6,14}$/,
};
export async function saveMarketing(fd: FormData) {
  const { db } = await requireAdmin();
  const { data: cur } = await db.from('settings').select('data').eq('id', 1).maybeSingle();
  const next: Record<string, unknown> = { ...(cur?.data || {}) };
  const bad: string[] = [];
  for (const [k, re] of Object.entries(MARKETING)) {
    // people often paste the whole <meta …> tag: keep only the content value
    let v = String(fd.get(k) ?? '').trim();
    const m = v.match(/content=["']([^"']+)["']/i); if (m) v = m[1];
    if (k === 'ga_id' || k === 'gtm_id' || k === 'gads_id') v = v.toUpperCase();
    if (k === 'gads_lead_label' && v.includes('/')) v = v.split('/').pop()!;
    if (!v) next[k] = null;
    else if (re.test(v)) next[k] = v;
    else bad.push(k.replace(/_/g, ' '));
  }
  const { error } = await db.from('settings').upsert({ id: 1, data: next, updated_at: new Date().toISOString() });
  if (error) throw new Error(error.message);
  refresh();
  redirect(`/admin/marketing?${bad.length ? `bad=${encodeURIComponent(bad.join(', '))}` : 'saved=1'}`);
}

export async function saveSettings(fd: FormData) {
  const { db } = await requireAdmin();
  const { data: cur } = await db.from('settings').select('data').eq('id', 1).maybeSingle();
  const next: Record<string, unknown> = { ...(cur?.data || {}) };
  for (const k of SETTING_KEYS) next[k] = String(fd.get(k) ?? '').trim() || null;
  for (const k of ['logo_url', 'favicon_url', 'og_image']) {
    const file = fd.get(`${k}__file`);
    if (file instanceof File && file.size > 0) next[k] = await upload(db, file, 'brand');
    else next[k] = String(fd.get(k) || '').trim() || null;
  }
  const { error } = await db.from('settings').upsert({ id: 1, data: next, updated_at: new Date().toISOString() });
  if (error) throw new Error(error.message);
  refresh();
  redirect('/admin/settings?saved=1');
}

export async function setLeadStatus(id: string, status: string, notes?: string) {
  const { db } = await requireAdmin();
  if (!['new', 'contacted', 'won', 'lost'].includes(status)) return;
  await db.from('leads').update({ status, ...(notes !== undefined ? { notes } : {}) }).eq('id', id);
  revalidatePath('/admin/leads'); revalidatePath('/admin');
}

export async function deleteLead(id: string) {
  const { db } = await requireAdmin();
  await db.from('leads').delete().eq('id', id);
  revalidatePath('/admin/leads');
}

export async function setApplicationStatus(id: string, status: string) {
  const { db } = await requireAdmin();
  if (!['new', 'shortlisted', 'rejected', 'hired'].includes(status)) return;
  await db.from('applications').update({ status }).eq('id', id);
  revalidatePath('/admin/applications');
}

export async function signOut() {
  const { db } = await requireAdmin();
  await db.auth.signOut();
  redirect('/admin/login');
}

/* ---------- Instagram auto-feed ---------- */
export async function saveInstagramToken(fd: FormData) {
  const { db } = await requireAdmin();
  const token = String(fd.get('ig_token') || '').trim();
  if (!/^[A-Za-z0-9_\-.|]{40,600}$/.test(token)) redirect('/admin/settings?ig=bad');
  const { checkInstagramToken } = await import('@/lib/instagram');
  const username = await checkInstagramToken(token);
  if (!username) redirect('/admin/settings?ig=bad');
  const now = new Date().toISOString();
  const { error } = await db.from('integrations').upsert({ key: 'instagram', token, username, refreshed_at: now, updated_at: now });
  if (error) throw new Error(error.message);
  revalidateTag('instagram'); refresh();
  redirect('/admin/settings?ig=ok');
}

export async function disconnectInstagram() {
  const { db } = await requireAdmin();
  await db.from('integrations').delete().eq('key', 'instagram');
  revalidateTag('instagram'); refresh();
  redirect('/admin/settings?ig=off');
}

/* ---------- Pages: per-page text, images and Google (SEO) ---------- */
export async function savePage(path: string, fd: FormData) {
  const { db } = await requireAdmin();
  const { editPage } = await import('@/lib/edit-pages');
  const { editorFields } = await import('@/lib/content-edit');
  const page = editPage(path);
  if (!page) throw new Error('Unknown page');
  const norm = (v: string) => v.replace(/\r\n/g, '\n').replace(/[ \t]+/g, ' ').trim();

  const edits: Record<string, string> = {};
  const fields = [
    ...(page.html ? editorFields(page.html) : []).map((f) => ({ key: f.key, image: f.kind === 'image', value: f.value, long: false })),
    ...page.extras.map((x) => ({ key: x.key, image: false, value: x.value, long: !!x.long })),
  ];
  for (const f of fields) {
    if (f.image) {
      const file = fd.get(`f:${f.key}__file`);
      let v = String(fd.get(`f:${f.key}`) ?? '').trim();
      if (file instanceof File && file.size > 0) v = await upload(db, file, 'pages');
      if (v && v !== f.value && /^(https?:\/\/|\/)/i.test(v)) edits[f.key] = v;
      continue;
    }
    const raw = fd.get(`f:${f.key}`);
    if (raw === null) continue;
    let v = String(raw).replace(/\r\n/g, '\n');
    v = f.long ? v.split('\n').map((l) => l.trim()).join('\n').trim() : v.replace(/\s+/g, ' ');
    // keep the spacing around inline words (e.g. "What you " + red "get.")
    const lead = /^\s/.test(f.value) ? ' ' : '', trail = /\s$/.test(f.value) ? ' ' : '';
    const val = f.long ? v : lead + v.trim() + trail;
    if (v.trim() && norm(val) !== norm(f.value)) edits[f.key] = val;
  }

  const { data: cur } = await db.from('settings').select('data').eq('id', 1).maybeSingle();
  const data: Record<string, any> = { ...(cur?.data || {}) };
  const content = { ...(data.content || {}) };
  if (Object.keys(edits).length) content[path] = edits; else delete content[path];
  data.content = content;
  const slug = path === '/' ? 'home' : path === '*' ? 'global' : path.slice(1);

  // URL handle (like Shopify): old address 301-redirects to the new one
  if (path !== '/' && path !== '*') {
    const { EDIT_PAGES } = await import('@/lib/edit-pages');
    const urls: Record<string, string> = { ...(data.urls || {}) };
    const handle = String(fd.get('seo_handle') ?? '').trim().toLowerCase()
      .replace(/^https?:\/\/[^/]+/, '').replace(/[^a-z0-9/-]+/g, '-').replace(/-+/g, '-').replace(/\/+/g, '/').replace(/^[/-]+|[/-]+$/g, '');
    const next = handle ? `/${handle}` : path;
    if (next === path) delete urls[path];
    else {
      const reserved = /^\/(admin|api|_next|assets|fonts|js|careers\/|og\.png|icon|favicon|robots|sitemap)/;
      const taken = EDIT_PAGES.some((p) => p.path === next) || Object.entries(urls).some(([k, v]) => k !== path && v === next);
      if (reserved.test(next + '/') || taken || next.length > 80) redirect(`/admin/pages/${slug}?err=url`);
      urls[path] = next;
    }
    data.urls = urls;
    const hidden = new Set<string>(data.noindex || []);
    if (fd.get('seo_noindex') === 'on') hidden.add(path); else hidden.delete(path);
    data.noindex = [...hidden];
  }
  const { error } = await db.from('settings').upsert({ id: 1, data, updated_at: new Date().toISOString() });
  if (error) throw new Error(error.message);

  if (path !== '*') {
    const title = String(fd.get('seo_title') || '').trim();
    const description = String(fd.get('seo_description') || '').trim();
    let og = String(fd.get('seo_og') || '').trim(); if (og === '/og.png') og = '';
    const file = fd.get('seo_og__file');
    if (file instanceof File && file.size > 0) og = await upload(db, file, 'seo');
    const custom = (title && title !== page.seo.title) || (description && description !== page.seo.description) || og;
    if (custom) {
      const { error: e2 } = await db.from('page_seo').upsert({
        path, title: title && title !== page.seo.title ? title : null,
        description: description && description !== page.seo.description ? description : null,
        og_image: og || null, updated_at: new Date().toISOString(),
      });
      if (e2) throw new Error(e2.message);
    } else await db.from('page_seo').delete().eq('path', path);
  }
  refresh();
  redirect(`/admin/pages/${slug}?saved=1`);
}

export async function resetPage(path: string) {
  const { db } = await requireAdmin();
  const { data: cur } = await db.from('settings').select('data').eq('id', 1).maybeSingle();
  const data: Record<string, any> = { ...(cur?.data || {}) };
  const content = { ...(data.content || {}) };
  delete content[path];
  data.content = content;
  await db.from('settings').upsert({ id: 1, data, updated_at: new Date().toISOString() });
  refresh();
  const slug = path === '/' ? 'home' : path === '*' ? 'global' : path.slice(1);
  redirect(`/admin/pages/${slug}?reset=1`);
}

/* ---------- Domain ---------- */
const VERCEL_IPS = ['76.76.21.21', '216.198.79.1', '216.198.79.65'];
async function dns(name: string, type: 'A' | 'CNAME') {
  try {
    const r = await fetch(`https://dns.google/resolve?name=${encodeURIComponent(name)}&type=${type}`, { cache: 'no-store' });
    const j = await r.json();
    return ((j.Answer || []) as { type: number; data: string }[]).map((a) => a.data.replace(/\.$/, '').toLowerCase());
  } catch { return []; }
}
export async function checkDomain(domain: string) {
  await requireAdmin();
  const d = domain.trim().toLowerCase().replace(/^https?:\/\//, '').replace(/^www\./, '').replace(/\/.*$/, '');
  if (!/^[a-z0-9-]+(\.[a-z0-9-]+)+$/.test(d)) return { ok: false, domain: d, apex: [], www: [], apexOk: false, wwwOk: false };
  const [apex, www] = await Promise.all([dns(d, 'A'), dns(`www.${d}`, 'CNAME')]);
  const apexOk = apex.some((ip) => VERCEL_IPS.includes(ip));
  const wwwOk = www.some((c) => /vercel-dns(-\d+)?\.com$/.test(c));
  return { ok: true, domain: d, apex, www, apexOk, wwwOk };
}

export async function saveDomain(fd: FormData) {
  const { db } = await requireAdmin();
  const d = String(fd.get('domain') || '').trim().toLowerCase().replace(/^https?:\/\//, '').replace(/^www\./, '').replace(/\/.*$/, '');
  const useWww = fd.get('www') === 'on';
  const makePrimary = fd.get('primary') === 'on';
  if (!/^[a-z0-9-]+(\.[a-z0-9-]+)+$/.test(d)) redirect('/admin/domain?e=bad');
  // Optional: add the domain to the Vercel project automatically when a token is configured
  let vercel = 'manual';
  const token = process.env.VERCEL_TOKEN, project = process.env.VERCEL_PROJECT_ID, team = process.env.VERCEL_TEAM_ID;
  if (token && project) {
    const q = team ? `?teamId=${team}` : '';
    const add = (name: string, extra: Record<string, unknown> = {}) => fetch(`https://api.vercel.com/v10/projects/${project}/domains${q}`, {
      method: 'POST', headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' }, body: JSON.stringify({ name, ...extra }),
    }).then((r) => r.ok || r.status === 409);
    const main = useWww ? `www.${d}` : d, other = useWww ? d : `www.${d}`;
    const ok1 = await add(main);
    const ok2 = await add(other, { redirect: main, redirectStatusCode: 308 });
    vercel = ok1 && ok2 ? 'added' : 'failed';
  }
  const { data: cur } = await db.from('settings').select('data').eq('id', 1).maybeSingle();
  const data: Record<string, any> = { ...(cur?.data || {}), domain: d, domain_www: useWww };
  if (makePrimary) data.site_url = `https://${useWww ? 'www.' : ''}${d}`;
  await db.from('settings').upsert({ id: 1, data, updated_at: new Date().toISOString() });
  refresh();
  redirect(`/admin/domain?saved=1&v=${vercel}${makePrimary ? '&p=1' : ''}`);
}

/* ---------- Media library ---------- */
const MEDIA_FOLDERS = ['library', 'pages', 'projects', 'themes', 'reviews', 'brand', 'seo', 'insta_posts'];
export async function listMedia(): Promise<import('@/lib/types').MediaFile[]> {
  const { db } = await requireAdmin();
  const lists = await Promise.all(MEDIA_FOLDERS.map(async (f) => {
    const { data } = await db.storage.from('media').list(f, { limit: 1000, sortBy: { column: 'created_at', order: 'desc' } });
    return (data || []).filter((x) => x.id && x.name !== '.emptyFolderPlaceholder').map((x) => {
      const path = `${f}/${x.name}`;
      return { path, url: db.storage.from('media').getPublicUrl(path).data.publicUrl, name: x.name.replace(/^\d+-[a-f0-9]{4,8}[-.]/, ''), size: Number((x.metadata as any)?.size || 0), created: x.created_at || '', folder: f };
    });
  }));
  return lists.flat().sort((a, b) => (b.created > a.created ? 1 : -1));
}
export async function uploadMedia(fd: FormData): Promise<{ url?: string; error?: string }> {
  const { db } = await requireAdmin();
  const file = fd.get('file');
  if (!(file instanceof File) || !file.size) return { error: 'No file' };
  try { return { url: await upload(db, file, 'library') }; } catch (e) { return { error: (e as Error).message }; }
}
export async function deleteMedia(path: string) {
  const { db } = await requireAdmin();
  if (!MEDIA_FOLDERS.some((f) => path.startsWith(`${f}/`)) || path.includes('..')) return;
  await db.storage.from('media').remove([path]);
  revalidatePath('/admin/media');
}
