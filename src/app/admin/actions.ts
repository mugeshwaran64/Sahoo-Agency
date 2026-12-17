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
  const path = `${folder}/${Date.now()}-${crypto.randomUUID().slice(0, 8)}.${ext}`;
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
  'ga_id', 'gtm_id', 'meta_pixel_id', 'gsc_verification', 'instagram', 'linkedin', 'behance', 'facebook', 'youtube'] as const;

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
