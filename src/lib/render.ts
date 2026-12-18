import type { Settings, Project, Theme, Review, Job } from './types';
import mocks from '@/content/theme-mocks';

export const esc = (s: unknown) =>
  String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const safeColor = (c: string, d: string) => (/^#[0-9a-f]{3,8}$/i.test(c || '') ? c : d);
const safeUrl = (u: string | null | undefined) => (u && /^(https?:\/\/|\/)/i.test(u) ? u : '#');
const domain = (u: string) => { try { return new URL(u).hostname.replace(/^www\./, ''); } catch { return u; } };

const ARROW = '<svg viewBox="0 0 16 16"><path d="M4 12 12 4M5.5 4H12v6.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const STAR = '<svg viewBox="0 0 20 20" fill="currentColor"><path d="m10 1.5 2.6 5.4 5.9.8-4.3 4.1 1 5.8L10 14.8l-5.2 2.8 1-5.8L1.5 7.7l5.9-.8L10 1.5Z"/></svg>';
const HEART = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.5s-7.5-4.6-9.3-9.4C1.4 7.6 3.6 4 7.2 4c2 0 3.6 1.1 4.8 2.7C13.2 5.1 14.8 4 16.8 4c3.6 0 5.8 3.6 4.5 7.1-1.8 4.8-9.3 9.4-9.3 9.4Z"/></svg>';
const EYE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/></svg>';

export function workCards(items: Project[]) {
  return items.map((p, i) =>
    `<a class="wc" href="${esc(safeUrl(p.url))}" target="_blank" rel="noopener" style="--c:${safeColor(p.color, '#B50A14')}" data-i="${i}" data-name="${esc(p.name)}" data-cat="${esc(p.category)}" data-logo="${esc(p.logo_url || '')}">` +
    `<div class="wc-shot"><img src="${esc(p.image_url)}" alt="${esc(p.name)} live store" width="1200" height="750" decoding="async"${i > 2 ? ' loading="lazy"' : ''}><span class="wc-live"><i></i>Live</span></div>` +
    `<div class="wc-meta"><div><h3>${esc(p.name)}</h3><span class="wc-dom">${esc(domain(p.url))}</span></div><span class="wc-go" aria-hidden="true">${ARROW}</span></div></a>`).join('\n');
}
export const workDots = (n: number) => Array.from({ length: n }, (_, i) => `<button aria-label="Show project ${i + 1}"><i></i></button>`).join('');

export function reviewCards(items: Review[]) {
  const ordered = [...items].sort((a, b) => Number(b.featured) - Number(a.featured));
  const colors = ['#B50A14', '#2E7D5B', '#3949AB', '#8A5A2B', '#7B3FA0'];
  return ordered.slice(0, 3).map((r, i) => {
    const av = r.avatar_url ? `<span class="tq-av" style="--a:#fff;overflow:hidden"><img src="${esc(r.avatar_url)}" alt="" width="44" height="44" style="width:100%;height:100%;object-fit:cover"></span>`
      : `<span class="tq-av" style="--a:${colors[i % colors.length]}">${esc(r.name.charAt(0))}</span>`;
    return `<figure class="tq${i === 0 ? ' feat' : ''}"><span class="tq-mark" aria-hidden="true">&ldquo;</span>` +
      `<span class="tq-stars" aria-label="${r.rating} out of 5">${STAR.repeat(Math.max(1, Math.min(5, r.rating || 5)))}</span>` +
      `<blockquote>${esc(r.quote)}</blockquote><figcaption>${av}<span><b>${esc(r.name)}</b><small>${esc(r.role)}</small></span></figcaption></figure>`;
  }).join('\n');
}

const MOCKS = mocks as Record<string, string>;
export function themeCards(items: Theme[]) {
  return items.map((t) => {
    const mock = MOCKS[t.slug];
    const scroll = t.preview_image ? `<img src="${esc(t.preview_image)}" alt="${esc(t.name)} theme preview" loading="lazy" style="display:block;width:100%">` : (mock || '');
    const live = (t.live_stores || []).filter((s) => s && s.label);
    const status = live.length ? `Live on ${live.length} store${live.length > 1 ? 's' : ''}` : t.subtitle;
    const btn = t.demo_url
      ? `<a class="pc2-btn" href="${esc(safeUrl(t.demo_url))}" target="_blank" rel="noopener">${EYE}Live preview</a>`
      : mock ? `<button class="pc2-btn" type="button" data-open="${esc(t.slug)}">${EYE}Live preview</button>` : '';
    return `<article class="pc2 rv" style="--fade:${safeColor(t.fade, '#F2F2F0')};--ink:${safeColor(t.ink, '#111111')}">
      <div class="pc2-img"><div class="tk-scroll">${scroll}</div>
        <div class="pc2-top"><h3>${esc(t.name)}</h3><span class="pc2-st"><i></i>${esc(status)}</span></div>
        <button class="like" type="button" data-id="${esc(t.slug)}" data-base="${Number(t.likes) || 0}" aria-pressed="false" aria-label="Like the ${esc(t.name)} theme">${HEART}<span class="lk-n">${Number(t.likes) || 0}</span></button></div>
      ${live.length ? `<div class="tk-live"><span>Live on</span>${live.map((s) => `<a href="${esc(safeUrl(s.url))}" target="_blank" rel="noopener">${esc(s.label)}</a>`).join('')}</div>` : ''}
      <div class="pc2-foot"><span class="pc2-who"><span class="pc2-logo" style="background:${safeColor(t.logo_bg, '#111')};color:${safeColor(t.logo_fg, '#fff')}">${esc(t.logo_text)}</span><span><b>${esc(t.customers_label)}</b><small>${esc(t.subtitle)}</small></span></span>${btn}</div>
    </article>`;
  }).join('\n');
}
export const themeTemplates = (items: Theme[]) =>
  items.filter((t) => !t.preview_image && MOCKS[t.slug]).map((t) => `<template id="tpl-${esc(t.slug)}">${MOCKS[t.slug]}</template>`).join('\n');

export function jobRows(items: Job[]) {
  if (!items.length) return '<p class="rl-note">No open roles right now. Send your work anyway and we&rsquo;ll reach out when there&rsquo;s a fit.</p>';
  return items.map((j) =>
    `<a class="rl rv" href="/careers/${esc(j.slug)}"><div><b>${esc(j.title)}</b><small>${esc(j.summary)}</small></div><span class="rl-t">${esc(j.type)}</span><span class="rl-go">Apply ${ARROW}</span></a>`).join('');
}

/** Fill tokens, slots, brand logo and social links into a ported HTML fragment. */
export function fill(html: string, s: Settings, slots: Record<string, string> = {}) {
  let out = html;
  for (const [k, v] of Object.entries(slots)) out = out.split(`<!--SLOT:${k}-->`).join(v);
  out = out
    .split('{{WA_URL}}').join(`https://wa.me/${esc(s.whatsapp.replace(/\D/g, ''))}`)
    .split('{{WA_DISPLAY}}').join(esc(formatPhone(s.whatsapp)))
    .split('{{EMAIL}}').join(esc(s.email));
  return out;
}

export function brandHeader(html: string, s: Settings) {
  if (!s.logo_url) return html;
  return html.replace(/<span class="logo-mark">[\s\S]*?<\/span>\s*<span class="logo-tag">[\s\S]*?<\/span>/,
    `<img src="${esc(s.logo_url)}" alt="${esc(s.brand_name)}" height="40" style="height:40px;width:auto;display:block">`);
}

export function brandFooter(html: string, s: Settings) {
  const social: [string, string | null][] = [['Instagram', s.instagram], ['LinkedIn', s.linkedin], ['Behance', s.behance]];
  for (const [label, url] of social) {
    const re = new RegExp(`<a href="#">${label}</a>`);
    html = html.replace(re, url ? `<a href="${esc(safeUrl(url))}" target="_blank" rel="noopener me">${label}</a>` : '');
  }
  return html;
}

export function formatPhone(digits: string) {
  const d = digits.replace(/\D/g, '');
  if (d.startsWith('91') && d.length === 12) return `+91 ${d.slice(2, 7)} ${d.slice(7)}`;
  return `+${d}`;
}

export function removeSection(html: string, id: string) {
  return html.replace(new RegExp(`<section[^>]*id="${id}"[\\s\\S]*?</section>`), '');
}

/** Pull one <section id="..."> out of a ported page. */
export function sectionById(html: string, id: string) {
  const m = html.match(new RegExp(`<section[^>]*id="${id}"[\\s\\S]*?</section>`));
  return m ? m[0] : '';
}

/** Turn a section's h2 into the page h1 (one h1 per page). */
export function promoteH1(section: string) {
  return section.replace(/<h2(\s[^>]*)?>/, '<h1$1>').replace(/<\/h2>/, '</h1>');
}

/** Point internal links at custom page URLs (Dashboard -> Pages -> URL handle). */
export function relink(html: string, urls: Record<string, string>) {
  if (!Object.keys(urls).length) return html;
  return html.replace(/href="(\/[a-z0-9/-]*)(?=["?#])/g, (m, p: string) => (urls[p] ? `href="${urls[p]}` : m));
}
export const relinkHref = (href: string, urls: Record<string, string>) => {
  const m = href.match(/^(\/[a-z0-9/-]*)(.*)$/);
  return m && urls[m[1]] ? urls[m[1]] + m[2] : href;
};
