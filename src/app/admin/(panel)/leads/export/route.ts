import { requireAdmin } from '@/lib/admin-auth';

export async function GET() {
  const { db } = await requireAdmin();
  const { data } = await db.from('leads').select('*').order('created_at', { ascending: false });
  const cols = ['created_at', 'name', 'phone', 'email', 'service', 'message', 'status', 'page'];
  const cell = (v: unknown) => `"${String(v ?? '').replace(/"/g, '""')}"`;
  const csv = [cols.join(','), ...(data || []).map((r: any) => cols.map((c) => cell(r[c])).join(','))].join('\n');
  return new Response('﻿' + csv, { headers: { 'Content-Type': 'text/csv; charset=utf-8', 'Content-Disposition': `attachment; filename="leads-${new Date().toISOString().slice(0, 10)}.csv"` } });
}
