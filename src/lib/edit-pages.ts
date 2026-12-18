import index from '@/content/page-index';
import about from '@/content/page-about';
import brand from '@/content/page-brand';
import careers from '@/content/page-careers';
import products from '@/content/page-products';
import stack from '@/content/page-stack';
import themes from '@/content/page-themes';
import { sectionById } from './render';
import { SERVICES, FAQ } from '@/app/(site)/services/data';
import { NAV_ITEMS, FOOTER_COLS } from './nav';

/** Separator between pieces of one page (an HTML comment, so the editor walks straight past it). */
export const CUT = '<!--CUT-->';

export type Extra = { key: string; label: string; value: string; group: string; long?: boolean };
export type EditPage = {
  path: string; label: string; hint: string;
  seo: { title: string; description: string };
  /** HTML whose texts/images are editable (null for pages without HTML content) */
  html: string | null;
  /** extra plain-text fields (React content) */
  extras: Extra[];
};

const svcHtml = [sectionById(index.main, 'services'), sectionById(index.main, 'marketing'), sectionById(index.main, 'process')].join(CUT);

const servicesExtras: Extra[] = [
  { key: 'sx.h.a', label: 'Heading', value: 'What you ', group: 'What you get' },
  { key: 'sx.h.b', label: 'Heading (red part)', value: 'get.', group: 'What you get' },
  ...SERVICES.flatMap((x, i): Extra[] => [
    { key: `svc.${i}.name`, label: `Card ${i + 1} · title`, value: x.name, group: 'What you get' },
    { key: `svc.${i}.time`, label: `Card ${i + 1} · timeline`, value: x.time, group: 'What you get' },
    { key: `svc.${i}.best`, label: `Card ${i + 1} · best for`, value: x.best, group: 'What you get' },
    { key: `svc.${i}.gets`, label: `Card ${i + 1} · what\u2019s included (one per line)`, value: x.gets.join('\n'), group: 'What you get', long: true },
  ]),
  { key: 'sq.h.a', label: 'Heading', value: 'Good questions, ', group: 'FAQ' },
  { key: 'sq.h.b', label: 'Heading (red part)', value: 'straight answers.', group: 'FAQ' },
  ...FAQ.flatMap(([q, a], i): Extra[] => [
    { key: `faq.${i}.q`, label: `Question ${i + 1}`, value: q, group: 'FAQ' },
    { key: `faq.${i}.a`, label: `Answer ${i + 1}`, value: a, group: 'FAQ', long: true },
  ]),
  { key: 'sc.h.a', label: 'Heading', value: 'Tell us what you\u2019re ', group: 'Closing call to action' },
  { key: 'sc.h.b', label: 'Heading (red part)', value: 'building.', group: 'Closing call to action' },
  { key: 'sc.btn', label: 'Main button', value: 'Start a project', group: 'Closing call to action' },
  { key: 'sc.wa', label: 'WhatsApp button', value: 'WhatsApp us', group: 'Closing call to action' },
];

const chromeExtras: Extra[] = [
  ...NAV_ITEMS.map(([h, d]): Extra => ({ key: `nav${h}`, label: `Menu: ${d}`, value: d, group: 'Header (desktop)' })),
  { key: 'hd.cta', label: 'Header button', value: 'Let\u2019s Talk', group: 'Header (desktop)' },
  ...NAV_ITEMS.map(([h, , m]): Extra => ({ key: `mnav${h}`, label: `Menu: ${m}`, value: m, group: 'Mobile menu' })),
  { key: 'mnav/contact', label: 'Menu: Contact', value: 'Contact', group: 'Mobile menu' },
  { key: 'mn.cta', label: 'Big button', value: 'Start a project', group: 'Mobile menu' },
  ...FOOTER_COLS.flatMap(([t, links], i): Extra[] => [
    { key: `ft.col.${i}`, label: `Column ${i + 1} title`, value: t, group: 'Footer' },
    ...links.map(([h, l]): Extra => ({ key: `ft${h}`, label: `Link: ${l}`, value: l, group: 'Footer' })),
  ]),
  { key: 'ft.card', label: 'Card heading', value: 'Got a project in mind?', group: 'Footer' },
  { key: 'ft.card.go', label: 'Card link', value: 'Let\u2019s talk', group: 'Footer' },
  { key: 'ft.city', label: 'Clock city', value: 'Bengaluru', group: 'Footer' },
];

export const EDIT_PAGES: EditPage[] = [
  { path: '/', label: 'Home', hint: 'Hero, work, services, process, reviews, contact',
    seo: { title: 'SAHOO Ventures | Shopify, Brand & Growth Studio in Bengaluru', description: 'Shopify stores, brand identities, apps and ads, built under one roof for founders who want more than a template. 85+ stores launched. Fixed price, in writing.' },
    html: index.main, extras: [] },
  { path: '/services', label: 'Services', hint: 'Service panels, cards, process, FAQ',
    seo: { title: 'Shopify, App & AI Development Services | SAHOO Ventures', description: 'Shopify and WooCommerce stores, mobile apps, SaaS, CRM automation, AI chatbots and growth marketing from one Bengaluru studio. Fixed price, in writing.' },
    html: svcHtml, extras: servicesExtras },
  { path: '/products', label: 'Products', hint: 'Fashion AI Studio',
    seo: { title: 'Fashion AI Studio | AI Model Photoshoots | SAHOO Ventures', description: 'Turn one garment photo into a ready-to-sell product: AI model photoshoots, product copy, SKUs, barcodes, labels and one-click Shopify publishing.' },
    html: products.main, extras: [] },
  { path: '/themes', label: 'Shopify themes', hint: 'Page text (theme cards are under Shopify themes)',
    seo: { title: 'Premium Shopify Themes for Fashion Brands | SAHOO Ventures', description: 'Shopify 2.0 fashion themes tested on real stores. Preview them live on desktop and mobile, and we set them up with your brand.' },
    html: themes.main, extras: [] },
  { path: '/brand-identity', label: 'Brand identity', hint: 'Logo, packaging, deliverables',
    seo: { title: 'Brand Identity Design | Logo & Packaging | SAHOO Ventures', description: 'Logo design, colour palette, typography, packaging, labels, social kits and brand guidelines for D2C and fashion brands, by SAHOO Ventures.' },
    html: brand.main, extras: [] },
  { path: '/stack', label: 'Stack', hint: 'Platform comparison & quiz',
    seo: { title: 'Shopify vs WooCommerce vs Custom Build | SAHOO Ventures', description: 'Compare Shopify, WooCommerce and a custom build in plain words. Answer 3 questions and get an honest recommendation for your online store.' },
    html: stack.main, extras: [] },
  { path: '/about', label: 'About us', hint: 'Story, founder, Instagram heading',
    seo: { title: 'About SAHOO Ventures | Shopify & Brand Studio, Bengaluru', description: 'Bengaluru studio building Shopify stores, apps and brands for founders in India and abroad. Fixed price in writing, you own everything, 30 days free support.' },
    html: about.main, extras: [
      { key: 'ig.h.a', label: 'Instagram heading', value: 'Inside the ', group: 'Instagram' },
      { key: 'ig.h.b', label: 'Instagram heading (red part)', value: 'studio.', group: 'Instagram' },
    ] },
  { path: '/careers', label: 'Careers', hint: 'Why join, hiring steps (roles are under Careers / Jobs)',
    seo: { title: 'Careers at SAHOO Ventures | Remote Shopify, React & Design Jobs', description: 'Join a small, remote-first studio building Shopify stores, apps and brands for clients in India and abroad. See open roles and apply online.' },
    html: careers.main, extras: [] },
  { path: '/contact', label: 'Contact us', hint: 'Contact form & details',
    seo: { title: 'Contact Us | Shopify, App & Brand Projects | SAHOO Ventures', description: 'Tell us what you are building. Message us on WhatsApp, call or send the form. We reply within a few hours, Monday to Saturday, from Bengaluru.' },
    html: sectionById(index.main, 'contact'), extras: [] },
  { path: '/privacy', label: 'Privacy policy', hint: 'Google title & description',
    seo: { title: 'Privacy Policy | SAHOO Ventures', description: 'How SAHOO Ventures collects, uses and protects the details you share through our website, contact form and job applications.' },
    html: null, extras: [] },
  { path: '/terms', label: 'Terms of service', hint: 'Google title & description',
    seo: { title: 'Terms of Service | SAHOO Ventures', description: 'The terms that apply when you use the SAHOO Ventures website or work with us on a Shopify, app, brand or marketing project.' },
    html: null, extras: [] },
  { path: '*', label: 'Header & footer', hint: 'Menu labels, buttons, footer — shown on every page',
    seo: { title: '', description: '' }, html: null, extras: chromeExtras },
];

export const editPage = (path: string) => EDIT_PAGES.find((p) => p.path === path);
export const pageSeo = (path: string) => editPage(path)!.seo;
export const slugOf = (path: string) => (path === '/' ? 'home' : path === '*' ? 'global' : path.slice(1));
