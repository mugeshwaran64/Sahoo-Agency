import { NextResponse } from 'next/server';
import { serviceClient } from '@/lib/supabase';
import { clean, clientIp, rateLimited } from '@/lib/guard';

const OK_TYPES = ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];

export async function POST(req: Request) {
  if (rateLimited(`apply:${clientIp(req)}`, 3)) return NextResponse.json({ error: 'Too many requests, try again in a minute.' }, { status: 429 });
  const fd = await req.formData().catch(() => null);
  if (!fd) return NextResponse.json({ error: 'Invalid request' }, { status: 400 });
  if (clean(fd.get('company'))) return NextResponse.json({ ok: true }); // honeypot

  const app = {
    job_id: clean(fd.get('job_id'), 60) || null, job_title: clean(fd.get('job_title'), 120) || null,
    name: clean(fd.get('name'), 120), email: clean(fd.get('email'), 160), phone: clean(fd.get('phone'), 40) || null,
    portfolio: clean(fd.get('portfolio'), 300) || null, message: clean(fd.get('message'), 4000) || null, resume_path: null as string | null,
  };
  if (!app.name || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(app.email)) return NextResponse.json({ error: 'Name and a valid email are required.' }, { status: 422 });
  if (app.portfolio && !/^https?:\/\//i.test(app.portfolio)) app.portfolio = `https://${app.portfolio}`;
  if (app.job_id && !/^[0-9a-f-]{36}$/i.test(app.job_id)) app.job_id = null;

  const db = serviceClient();
  if (!db) return NextResponse.json({ error: 'Applications are not enabled yet. Please email us instead.' }, { status: 503 });

  const file = fd.get('resume');
  if (file instanceof File && file.size > 0) {
    if (file.size > 5 * 1024 * 1024) return NextResponse.json({ error: 'Resume must be under 5 MB.' }, { status: 413 });
    if (!OK_TYPES.includes(file.type)) return NextResponse.json({ error: 'Resume must be a PDF or Word file.' }, { status: 415 });
    const ext = file.name.split('.').pop()?.toLowerCase().replace(/[^a-z]/g, '') || 'pdf';
    const path = `${new Date().toISOString().slice(0, 10)}/${crypto.randomUUID()}.${ext}`;
    const up = await db.storage.from('resumes').upload(path, file, { contentType: file.type, upsert: false });
    if (up.error) return NextResponse.json({ error: 'Could not upload resume.' }, { status: 500 });
    app.resume_path = path;
  }
  const { error } = await db.from('applications').insert(app);
  if (error) { console.error('[apply]', error.message); return NextResponse.json({ error: 'Could not save application.' }, { status: 500 }); }
  return NextResponse.json({ ok: true });
}
