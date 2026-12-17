import 'server-only';
import { serviceClient } from './supabase';
import type { InstaPost } from './types';

/* Instagram auto-feed (Instagram API with Instagram Login).
   The long-lived token lives in the private `integrations` table (admin-only, never sent to the browser),
   or in the INSTAGRAM_ACCESS_TOKEN env var. Long-lived tokens last 60 days; we refresh them after 7. */

const API = 'https://graph.instagram.com';
const REFRESH_AFTER_MS = 7 * 24 * 60 * 60 * 1000;

type Row = { key: string; token: string | null; username: string | null; refreshed_at: string | null };

async function readToken(): Promise<{ token: string; row: Row | null } | null> {
  const db = serviceClient();
  if (db) {
    const { data } = await db.from('integrations').select('*').eq('key', 'instagram').maybeSingle();
    if (data?.token) return { token: data.token as string, row: data as Row };
  }
  const env = process.env.INSTAGRAM_ACCESS_TOKEN;
  return env ? { token: env, row: null } : null;
}

/** Refresh a stored long-lived token when it is older than a week, so it never expires. */
async function maybeRefresh(token: string, row: Row | null) {
  if (!row) return token;
  const age = row.refreshed_at ? Date.now() - new Date(row.refreshed_at).getTime() : Infinity;
  if (age < REFRESH_AFTER_MS) return token;
  try {
    const r = await fetch(`${API}/refresh_access_token?grant_type=ig_refresh_token&access_token=${encodeURIComponent(token)}`, { cache: 'no-store' });
    const j = await r.json();
    if (j?.access_token) {
      await serviceClient()?.from('integrations').update({ token: j.access_token, refreshed_at: new Date().toISOString() }).eq('key', 'instagram');
      return j.access_token as string;
    }
  } catch { /* keep the current token */ }
  return token;
}

type Media = { id: string; caption?: string; media_type: string; media_url?: string; thumbnail_url?: string; permalink: string };

/** Latest posts from the connected account, or [] when not connected / on any error. Cached for an hour. */
export async function getInstagramFeed(limit = 12): Promise<InstaPost[]> {
  const t = await readToken();
  if (!t) return [];
  const token = await maybeRefresh(t.token, t.row);
  try {
    const url = `${API}/me/media?fields=id,caption,media_type,media_url,thumbnail_url,permalink&limit=${limit}&access_token=${encodeURIComponent(token)}`;
    const r = await fetch(url, { next: { revalidate: 3600, tags: ['instagram'] } });
    if (!r.ok) { console.error('[instagram] feed', r.status); return []; }
    const j = (await r.json()) as { data?: Media[] };
    return (j.data ?? [])
      .map((m, i) => ({
        id: m.id,
        image_url: (m.media_type === 'VIDEO' ? m.thumbnail_url : m.media_url) || '',
        link: m.permalink,
        caption: (m.caption || '').split('\n')[0].slice(0, 120),
        sort: i,
        published: true,
      }))
      .filter((p) => p.image_url && /^https:\/\//.test(p.image_url) && /^https:\/\/(www\.)?instagram\.com\//.test(p.link));
  } catch (e) {
    console.error('[instagram] feed failed', e);
    return [];
  }
}

/** Check a token and return the account's username (used when saving it in the dashboard). */
export async function checkInstagramToken(token: string): Promise<string | null> {
  try {
    const r = await fetch(`${API}/me?fields=username&access_token=${encodeURIComponent(token)}`, { cache: 'no-store' });
    const j = await r.json();
    return typeof j?.username === 'string' ? j.username : null;
  } catch {
    return null;
  }
}
