'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';

type Item = { href: string; label: string; badge?: number };
const GROUPS: { h: string; items: Item[] }[] = [
  { h: 'Overview', items: [{ href: '/admin', label: 'Dashboard' }] },
  { h: 'Inbox', items: [{ href: '/admin/leads', label: 'Leads' }, { href: '/admin/applications', label: 'Applications' }] },
  { h: 'Website', items: [{ href: '/admin/projects', label: 'Work / Projects' }, { href: '/admin/themes', label: 'Shopify themes' }, { href: '/admin/reviews', label: 'Testimonials' }, { href: '/admin/jobs', label: 'Careers / Jobs' }, { href: '/admin/instagram', label: 'Instagram posts' }] },
  { h: 'Settings', items: [{ href: '/admin/settings', label: 'Brand & contact' }, { href: '/admin/seo', label: 'Page SEO' }] },
];

export default function Shell({ email, newLeads, newApps, signOut, children }: { email: string; newLeads: number; newApps: number; signOut: () => Promise<void>; children: React.ReactNode }) {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const badge = (href: string) => (href === '/admin/leads' ? newLeads : href === '/admin/applications' ? newApps : 0);
  const active = (href: string) => (href === '/admin' ? path === '/admin' : path.startsWith(href));
  return (
    <div className={`ad-shell${open ? ' open' : ''}`} onClick={(e) => { if (open && (e.target as HTMLElement).classList.contains('ad-shell')) setOpen(false); }}>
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
      <div className="ad-main">
        <button className="btn ghost sm ad-burger" onClick={() => setOpen(true)} style={{ marginBottom: 14 }}>☰ Menu</button>
        {children}
      </div>
    </div>
  );
}
