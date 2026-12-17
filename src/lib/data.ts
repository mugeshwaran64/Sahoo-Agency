import { cache } from 'react';
import { publicClient } from './supabase';
import { getInstagramFeed } from './instagram';
import { seedSettings, seedProjects, seedThemes, seedReviews, seedJobs } from './seed';
import type { Settings, Project, Theme, Review, Job, PageSeo, InstaPost } from './types';

async function list<T>(table: string, fallback: T[]): Promise<T[]> {
  const db = publicClient();
  if (!db) return fallback;
  const { data, error } = await db.from(table).select('*').eq('published', true).order('sort', { ascending: true });
  if (error) { console.error(`[data] ${table}:`, error.message); return fallback; }
  return (data as T[]) ?? fallback;
}

export const getSettings = cache(async (): Promise<Settings> => {
  const db = publicClient();
  if (!db) return seedSettings;
  const { data, error } = await db.from('settings').select('data').eq('id', 1).maybeSingle();
  if (error || !data) return seedSettings;
  return sanitize({ ...seedSettings, ...(data.data as Partial<Settings>) });
});

/** IDs end up inside inline scripts, so only allow their real formats. */
function sanitize(s: Settings): Settings {
  const ok = (v: string | null, re: RegExp) => (v && re.test(v) ? v : null);
  return {
    ...s,
    ga_id: ok(s.ga_id, /^G-[A-Z0-9]{4,16}$/),
    gtm_id: ok(s.gtm_id, /^GTM-[A-Z0-9]{4,12}$/),
    meta_pixel_id: ok(s.meta_pixel_id, /^\d{8,20}$/),
    gsc_verification: ok(s.gsc_verification, /^[A-Za-z0-9_-]{10,100}$/),
    whatsapp: (s.whatsapp || seedSettings.whatsapp).replace(/\D/g, '') || seedSettings.whatsapp,
    site_url: /^https?:\/\//.test(s.site_url || '') ? s.site_url.replace(/\/$/, '') : seedSettings.site_url,
  };
}

export const getProjects = cache(() => list<Project>('projects', seedProjects));
export const getThemes = cache(() => list<Theme>('themes', seedThemes));
export const getReviews = cache(() => list<Review>('reviews', seedReviews));
export const getJobs = cache(() => list<Job>('jobs', seedJobs));
/** Instagram: the connected account's latest posts; falls back to posts added by hand in /admin/instagram. */
export const getInstaPosts = cache(async (): Promise<InstaPost[]> => {
  const live = await getInstagramFeed();
  return live.length ? live : list<InstaPost>('insta_posts', []);
});

export const getPageSeo = cache(async (path: string): Promise<PageSeo | null> => {
  const db = publicClient();
  if (!db) return null;
  const { data } = await db.from('page_seo').select('*').eq('path', path).maybeSingle();
  return (data as PageSeo) ?? null;
});

export async function getJob(slug: string) {
  return (await getJobs()).find((j) => j.slug === slug) ?? null;
}
