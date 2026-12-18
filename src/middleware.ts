import { NextResponse, type NextRequest } from 'next/server';
import { createServerClient } from '@supabase/ssr';

/* ---------- Custom page URLs (Dashboard -> Pages -> URL handle) ---------- */
let urlCache: { at: number; map: Record<string, string> } | null = null;
async function urlMap(): Promise<Record<string, string>> {
  if (urlCache && Date.now() - urlCache.at < 60_000) return urlCache.map;
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL, anon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  let map: Record<string, string> = urlCache?.map || {};
  if (url && anon) {
    try {
      const r = await fetch(`${url}/rest/v1/settings?id=eq.1&select=urls:data->urls`, { headers: { apikey: anon, Authorization: `Bearer ${anon}` }, cache: 'no-store' });
      if (r.ok) map = ((await r.json())?.[0]?.urls as Record<string, string>) || {};
    } catch { /* keep the last known map */ }
  }
  urlCache = { at: Date.now(), map };
  return map;
}

async function pages(req: NextRequest) {
  const map = await urlMap();
  const path = req.nextUrl.pathname.replace(/\/$/, '') || '/';
  if (!Object.keys(map).length) return NextResponse.next();
  // old address -> new address (301 keeps Google ranking)
  const moved = map[path];
  if (moved && moved !== path) { const u = req.nextUrl.clone(); u.pathname = moved; return NextResponse.redirect(u, 301); }
  // new address -> serve the original page
  const orig = Object.keys(map).find((k) => map[k] === path);
  if (orig) { const u = req.nextUrl.clone(); u.pathname = orig; return NextResponse.rewrite(u); }
  return NextResponse.next();
}

export async function middleware(req: NextRequest) {
  const path = req.nextUrl.pathname;
  if (!path.startsWith('/admin')) return pages(req);
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL, anon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !anon) return path.startsWith('/admin/setup') ? NextResponse.next() : NextResponse.redirect(new URL('/admin/setup', req.url));
  let res = NextResponse.next({ request: req });
  const db = createServerClient(url, anon, {
    cookies: {
      getAll: () => req.cookies.getAll(),
      setAll: (list) => {
        list.forEach(({ name, value }) => req.cookies.set(name, value));
        res = NextResponse.next({ request: req });
        list.forEach(({ name, value, options }) => res.cookies.set(name, value, options));
      },
    },
  });
  const { data: { user } } = await db.auth.getUser();
  const isLogin = path.startsWith('/admin/login');
  if (!user && !isLogin) return NextResponse.redirect(new URL('/admin/login', req.url));
  if (user && isLogin) return NextResponse.redirect(new URL('/admin', req.url));
  res.headers.set('X-Robots-Tag', 'noindex, nofollow');
  return res;
}

export const config = { matcher: ['/admin/:path*', '/((?!_next/|api/|admin|assets/|fonts/|js/|favicon|icon|og\\.png|robots\\.txt|sitemap\\.xml|.*\\.[a-z0-9]+$).*)'] };
