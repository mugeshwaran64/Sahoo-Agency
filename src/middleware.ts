import { NextResponse, type NextRequest } from 'next/server';
import { createServerClient } from '@supabase/ssr';

export async function middleware(req: NextRequest) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL, anon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  const path = req.nextUrl.pathname;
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

export const config = { matcher: ['/admin/:path*'] };
