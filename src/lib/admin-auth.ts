import 'server-only';
import { redirect } from 'next/navigation';
import { adminClient, isAllowedAdmin } from './supabase';

/** Returns a cookie-bound Supabase client for a verified admin, or redirects to login. */
export async function requireAdmin() {
  const db = await adminClient();
  if (!db) redirect('/admin/setup');
  const { data: { user } } = await db.auth.getUser();
  if (!user || !isAllowedAdmin(user.email)) redirect('/admin/login');
  const { data: ok } = await db.rpc('is_admin');
  if (!ok) redirect('/admin/login?e=not-admin');
  return { db, user };
}
