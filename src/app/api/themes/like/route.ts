import { NextResponse } from 'next/server';
import { serviceClient } from '@/lib/supabase';
import { clean, clientIp, rateLimited } from '@/lib/guard';

export async function POST(req: Request) {
  if (rateLimited(`like:${clientIp(req)}`, 20)) return NextResponse.json({ error: 'Too many requests' }, { status: 429 });
  const body = await req.json().catch(() => null);
  const slug = clean(body?.id, 60);
  const delta = body?.delta === -1 ? -1 : 1;
  if (!/^[a-z0-9-]+$/.test(slug)) return NextResponse.json({ error: 'Invalid theme' }, { status: 400 });
  const db = serviceClient();
  if (!db) return NextResponse.json({ ok: true, stored: false });
  const { data, error } = await db.rpc('bump_theme_like', { theme_slug: slug, d: delta });
  if (error) return NextResponse.json({ error: 'Could not save' }, { status: 500 });
  return NextResponse.json({ ok: true, likes: data });
}
