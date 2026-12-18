'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';

type Item = { href: string; label: string; badge?: number };
const GROUPS: { h: string; items: Item[] }[] = [
  { h: 'Overview', items: [{ href: '/admin', label: 'Dashboard' }] },
  { h: 'Inbox', items: [{ href: '/admin/leads', label: 'Leads' }, { href: '/admin/applications', label: 'Applications' }] },
  { h: 'Website', items: [{ href: '/admin/pages', label: 'Pages, text & SEO' }, { href: '/admin/projects', label: 'Work / Projects' }, { href: '/admin/themes', label: 'Shopify themes' }, { href: '/admin/reviews', label: 'Testimonials' }, { href: '/admin/jobs', label: 'Careers / Jobs' }, { href: '/admin/instagram', label: 'Instagram posts' }] },
  { h: 'Settings', items: [{ href: '/admin/settings', label: 'Brand, contact & Google' }] },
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
                {it.label}{badge(it.href) > 0 && <em>{badge(it.href)}</em>}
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
