'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';

type Item = { href: string; label: string; icon: string };
// 24x24 stroke icons (path data)
const I = {
  home: 'M3 11.5 12 4l9 7.5M5.5 10v9.5h13V10', inbox: 'M3.5 13.5 6 5h12l2.5 8.5M3.5 13.5V19h17v-5.5h-5a3.5 3.5 0 0 1-7 0h-5Z', user: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm-7.5 8.5a7.5 7.5 0 0 1 15 0',
  page: 'M6 3.5h8l4 4V20.5H6Zm8 0v4h4M9 12h6M9 16h6', image: 'M4 5h16v14H4Zm0 10 4.5-4.5 4 4 2.5-2.5L20 17M15.5 9.5h.01', work: 'M4 7.5h16v12H4Zm5-3h6v3H9Z',
  theme: 'M4 4.5h16v15H4Zm0 4h16M8 4.5v4', star: 'm12 4 2.4 4.9 5.4.8-3.9 3.8.9 5.4L12 16.4l-4.8 2.5.9-5.4-3.9-3.8 5.4-.8Z', job: 'M12 3.5v4m0 9v4M3.5 12h4m9 0h4M6 6l2.8 2.8m6.4 6.4L18 18M6 18l2.8-2.8m6.4-6.4L18 6',
  insta: 'M4.5 4.5h15v15h-15Zm7.5 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7Zm4.5-8h.01', chart: 'M4 20V10m5.3 10V4m5.4 16v-7M20 20v-4', globe: 'M12 20.5a8.5 8.5 0 1 0 0-17 8.5 8.5 0 0 0 0 17Zm-8.5-8.5h17M12 3.5c2.5 2.6 3.5 5.4 3.5 8.5s-1 5.9-3.5 8.5c-2.5-2.6-3.5-5.4-3.5-8.5s1-5.9 3.5-8.5Z',
  gear: 'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6Zm7.4-3a7.4 7.4 0 0 0-.1-1.2l2-1.6-2-3.4-2.4 1a7.6 7.6 0 0 0-2-1.2L14.5 3h-4l-.4 2.6a7.6 7.6 0 0 0-2 1.2l-2.4-1-2 3.4 2 1.6a7.6 7.6 0 0 0 0 2.4l-2 1.6 2 3.4 2.4-1a7.6 7.6 0 0 0 2 1.2l.4 2.6h4l.4-2.6a7.6 7.6 0 0 0 2-1.2l2.4 1 2-3.4-2-1.6c.1-.4.1-.8.1-1.2Z',
};
const GROUPS: { h: string; items: Item[] }[] = [
  { h: 'Overview', items: [{ href: '/admin', label: 'Dashboard', icon: I.home }] },
  { h: 'Inbox', items: [{ href: '/admin/leads', label: 'Leads', icon: I.inbox }, { href: '/admin/applications', label: 'Applications', icon: I.user }] },
  { h: 'Website', items: [
    { href: '/admin/pages', label: 'Pages, text & SEO', icon: I.page }, { href: '/admin/media', label: 'Media library', icon: I.image },
    { href: '/admin/projects', label: 'Work / Projects', icon: I.work }, { href: '/admin/themes', label: 'Shopify themes', icon: I.theme },
    { href: '/admin/reviews', label: 'Testimonials', icon: I.star }, { href: '/admin/jobs', label: 'Careers / Jobs', icon: I.job }, { href: '/admin/instagram', label: 'Instagram posts', icon: I.insta },
  ] },
  { h: 'Grow', items: [{ href: '/admin/marketing', label: 'Google & marketing', icon: I.chart }, { href: '/admin/domain', label: 'Domain', icon: I.globe }] },
  { h: 'Settings', items: [{ href: '/admin/settings', label: 'Brand & contact', icon: I.gear }] },
];

export default function Shell({ email, newLeads, newApps, signOut, children }: { email: string; newLeads: number; newApps: number; signOut: () => Promise<void>; children: React.ReactNode }) {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const badge = (href: string) => (href === '/admin/leads' ? newLeads : href === '/admin/applications' ? newApps : 0);
  useEffect(() => { setOpen(false); }, [path]);
  useEffect(() => {
    if (!open) return;
    const k = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false); };
    document.addEventListener('keydown', k);
    document.documentElement.style.overflow = 'hidden';
    return () => { document.removeEventListener('keydown', k); document.documentElement.style.overflow = ''; };
  }, [open]);
  const active = (href: string) => (href === '/admin' ? path === '/admin' : path.startsWith(href));
  return (
    <div className={`ad-shell${open ? ' open' : ''}`}>
      <button type="button" className="ad-scrim" aria-label="Close menu" tabIndex={open ? 0 : -1} onClick={() => setOpen(false)} />
      <aside className="ad-side">
        <div className="ad-brand"><i>S</i><div><b>SAHOO Ventures</b><small>Admin dashboard</small></div></div>
        {GROUPS.map((g) => (
          <nav className="ad-nav" key={g.h} aria-label={g.h}>
            <div className="ad-nav-h">{g.h}</div>
            {g.items.map((it) => (
              <Link key={it.href} href={it.href} aria-current={active(it.href) ? 'page' : undefined} onClick={() => setOpen(false)}>
                <span className="ad-ni"><svg viewBox="0 0 24 24" aria-hidden="true"><path d={it.icon} /></svg>{it.label}</span>{badge(it.href) > 0 && <em>{badge(it.href)}</em>}
              </Link>
            ))}
          </nav>
        ))}
        <div className="ad-side-foot">
          <a href="/" target="_blank" rel="noopener">View website ↗</a>
          <span style={{ fontSize: 12, color: 'rgba(255,255,255,.45)', overflow: 'hidden', textOverflow: 'ellipsis' }}>{email}</span>
          <form action={signOut}><button type="submit">Sign out</button></form>
        </div>
      </aside>
      <div className="ad-col">
        <div className="ad-mbar">
          <div className="ad-brand"><i>S</i><div><b>SAHOO</b><small>Admin</small></div></div>
          <button type="button" onClick={() => setOpen(true)} aria-label="Open menu" aria-expanded={open}>☰ Menu</button>
        </div>
        <div className="ad-main">{children}</div>
      </div>
    </div>
  );
}
