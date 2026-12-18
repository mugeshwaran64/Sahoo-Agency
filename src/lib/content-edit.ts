/**
 * Page text & image editing.
 * Every visible text node and <img> in a page's HTML gets a stable key (hash of the original + occurrence),
 * so the dashboard can override it without touching the layout. Edits are stored per page path.
 */
export type EditField = { key: string; kind: 'text' | 'image'; tag: string; value: string; group: string };
export type Edits = Record<string, string>;

const SKIP = new Set(['script', 'style', 'svg', 'template', 'noscript']);
const VOID = new Set(['img', 'br', 'hr', 'input', 'source', 'meta', 'link', 'wbr', 'area', 'col', 'embed', 'track', 'use', 'path', 'circle', 'rect']);
const TOKEN = /<!--[\s\S]*?-->|<(\/?)([a-zA-Z][a-zA-Z0-9-]*)((?:[^>"']|"[^"]*"|'[^']*')*)>|([^<]+)/g;

const ENT: Record<string, string> = {
  amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: '\u00a0', rsquo: '\u2019', lsquo: '\u2018', ldquo: '\u201c', rdquo: '\u201d',
  mdash: '\u2014', ndash: '\u2013', hellip: '\u2026', times: '\u00d7', rarr: '\u2192', larr: '\u2190', middot: '\u00b7', copy: '\u00a9', reg: '\u00ae', trade: '\u2122', bull: '\u2022', deg: '\u00b0', rupee: '\u20b9',
};
export const decode = (s: string) => s.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (m, e: string) =>
  e[0] === '#' ? String.fromCodePoint(e[1].toLowerCase() === 'x' ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10)) : ENT[e.toLowerCase()] ?? m);
const encode = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

function hash(s: string) {
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193); }
  return (h >>> 0).toString(36);
}

const editable = (t: string) => /[A-Za-z0-9\u0900-\u0DFF]/.test(t) && !t.includes('{{');
const attr = (a: string, name: string) => a.match(new RegExp(`\\s${name}\\s*=\\s*"([^"]*)"`, 'i'))?.[1];
const safeSrc = (u: string) => (/^(https?:\/\/|\/)[^"<>\s]*$/i.test(u) ? u : null);

/** Walk the HTML once; `onText`/`onImg` may return a replacement string. */
function walk(html: string, onText: (key: string, raw: string, tag: string, group: string) => string | void,
  onImg: (key: string, src: string, group: string) => string | void) {
  const seen = new Map<string, number>();
  const id = (p: string, v: string) => { const b = `${p}${hash(v)}`; const n = (seen.get(b) || 0) + 1; seen.set(b, n); return `${b}.${n}`; };
  const stack: string[] = [];
  let skip = 0, group = 'Top of page', sectionOpen = false, out = '', m: RegExpExecArray | null;
  TOKEN.lastIndex = 0;
  while ((m = TOKEN.exec(html))) {
    const [all, close, name, attrs, text] = m;
    if (text !== undefined) {
      const t = text.trim();
      if (!skip && editable(t)) {
        const tag = stack[stack.length - 1] || '';
        if (sectionOpen && /^h[1-3]$/.test(tag)) { group = decode(t); sectionOpen = false; }
        const r = onText(id('t', t), text, tag, group);
        if (typeof r === 'string') { out += r; continue; }
      }
      out += all; continue;
    }
    if (!name) { out += all; continue; }
    const n = name.toLowerCase();
    if (SKIP.has(n) && !attrs.trim().endsWith('/')) skip += close ? -1 : 1;
    if (skip < 0) skip = 0;
    if (close) { const at = stack.lastIndexOf(n); if (at >= 0) stack.length = at; }
    else if (!VOID.has(n) && !attrs.trim().endsWith('/')) stack.push(n);
    if (!close) {
      if (n === 'section') { sectionOpen = true; group = attr(attrs, 'aria-label') || attr(attrs, 'id') || 'Section'; }
      if (n === 'img' && !skip) {
        const src = attr(attrs, 'src');
        if (src && !src.includes('{{')) {
          const r = onImg(id('i', src), src, group);
          if (typeof r === 'string') { out += all.replace(/(\ssrc\s*=\s*")[^"]*(")/i, `$1${r}$2`); continue; }
        }
      }
    }
    out += all;
  }
  return out;
}

/** List the editable fields of a page (defaults = what's in the code). */
export function scanFields(html: string): EditField[] {
  const out: EditField[] = [];
  walk(html,
    (key, raw, tag, group) => { out.push({ key, kind: 'text', tag, value: decode(raw.trim()).replace(/\s+/g, ' '), group }); },
    (key, src, group) => { out.push({ key, kind: 'image', tag: 'img', value: src, group }); });
  return out;
}

/** Apply saved edits to page HTML. Unknown keys are ignored, so editing the code never breaks the page. */
export function applyEdits(html: string, edits: Edits | undefined) {
  if (!edits || !Object.keys(edits).length) return html;
  return walk(html,
    (key, raw) => {
      const v = edits[key];
      if (v === undefined) return;
      const lead = raw.match(/^\s*/)![0], trail = raw.match(/\s*$/)![0];
      return lead + encode(v) + trail;
    },
    (key) => { const v = edits[key]; return v && safeSrc(v) ? v.replace(/"/g, '%22') : undefined; });
}

/** Edits for plain React text (structured fields): edited value or the default. */
export const pick = (edits: Edits | undefined, key: string, dflt: string) => {
  const v = edits?.[key];
  return v !== undefined && v !== '' ? v : dflt;
};

/** Small icons and partner logos are part of the design, not content: they stay out of the page editor. */
export const isDesignImage = (src: string) => /\/assets\/(icons|partners)\//.test(src) || /\.svg(\?|$)/i.test(src);

/** Fields shown in the dashboard editor (texts + real photos). */
export const editorFields = (html: string) => scanFields(html).filter((f) => f.kind === 'text' || !isDesignImage(f.value));
