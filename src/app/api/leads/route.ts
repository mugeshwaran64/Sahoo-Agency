import { NextResponse } from 'next/server';
import { serviceClient } from '@/lib/supabase';
import { clean, clientIp, rateLimited } from '@/lib/guard';

export async function POST(req: Request) {
  if (rateLimited(`lead:${clientIp(req)}`, 5)) return NextResponse.json({ error: 'Too many requests' }, { status: 429 });
  const body = await req.json().catch(() => null);
  if (!body) return NextResponse.json({ error: 'Invalid request' }, { status: 400 });
  const lead = {
    name: clean(body.name, 120), phone: clean(body.phone, 40), email: clean(body.email, 160) || null,
    service: clean(body.service, 80) || null, message: clean(body.message, 4000) || null, page: clean(body.page, 200) || null,
  };
  if (!lead.name || !/\d{7,}/.test(lead.phone.replace(/\D/g, ''))) return NextResponse.json({ error: 'Name and a valid phone are required' }, { status: 422 });
  if (lead.email && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(lead.email)) lead.email = null;

  const db = serviceClient();
  if (!db) { console.warn('[leads] Supabase not configured; lead not stored', lead.name); return NextResponse.json({ ok: true, stored: false }); }
  const { error } = await db.from('leads').insert(lead);
  if (error) { console.error('[leads]', error.message); return NextResponse.json({ error: 'Could not save' }, { status: 500 }); }
  return NextResponse.json({ ok: true });
}
