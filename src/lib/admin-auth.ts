import 'server-only';
import { cache } from 'react';
import { redirect } from 'next/navigation';
import { adminClient, isAllowedAdmin } from './supabase';

/**
 * Returns a cookie-bound Supabase client for a verified admin, or redirects to login.
 * Cached per request: the panel layout and the page share one check, and the
 * user + admin lookups run in parallel (each is a round trip to Supabase).
 */
export const requireAdmin = cache(async () => {
  const db = await adminClient();
  if (!db) redirect('/admin/setup');
  const [{ data: { user } }, { data: ok }] = await Promise.all([db.auth.getUser(), db.rpc('is_admin')]);
  if (!user || !isAllowedAdmin(user.email)) redirect('/admin/login');
  if (!ok) redirect('/admin/login?e=not-admin');
  return { db, user };
});
