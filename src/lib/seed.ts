// Starter content. Used when Supabase is not configured yet, and as the
// initial rows in supabase/seed.sql. Edit real content in /admin.
import type { Settings, Project, Theme, Review, Job } from './types';

export const seedSettings: Settings = {
  brand_name: 'SAHOO Ventures',
  tagline: 'Build · Brand · Grow',
  logo_url: null,
  favicon_url: null,
  whatsapp: '918123192020',
  email: 'hello@sahooventures.com',
  address: 'BHIVE Workspace, Bellandur, Bengaluru 560103',
  site_url: process.env.NEXT_PUBLIC_SITE_URL || 'https://www.sahooventures.com',
  default_title: 'SAHOO Ventures | Shopify, Brand & Growth Studio in Bengaluru',
  default_description:
    'SAHOO Ventures designs and builds high-converting Shopify stores, WooCommerce sites, mobile apps, brand identities and ads for founders in India and worldwide. Fixed price, in writing.',
  og_image: null,
  ga_id: null,
  gtm_id: null,
  meta_pixel_id: null,
  gsc_verification: null,
  instagram: 'https://www.instagram.com/shopify.with.judhisthir/',
  linkedin: null,
  behance: null,
  facebook: null,
  youtube: null,
};

const p = (id: string, name: string, category: string, url: string, img: string, logo: string | null, color: string, sort: number): Project =>
  ({ id, name, category, url, image_url: `/assets/work/${img}-lg.jpg`, logo_url: logo ? `/assets/clients/${logo}.png` : null, color, sort, published: true });

export const seedProjects: Project[] = [
  p('p1', 'Amary Beauté', 'Calm-first skincare', 'https://www.amarybeaute.com/', 'amary', null, '#2E7D5B', 1),
  p('p2', 'Lionaire', 'Linen menswear', 'https://lionaire.in/', 'lionaire', 'lionaire', '#3949AB', 2),
  p('p3', 'Prahla Silks', 'Kanjivaram silk sarees', 'https://prahlasilks.com/', 'prahla', 'prahlasilks', '#A3195B', 3),
  p('p4', 'Aroha Coffee Co.', 'Shade-grown coffee', 'https://arohacoffeeco.com/', 'aroha', null, '#8A5A2B', 4),
  p('p5', 'Pitari by Priya', 'Handcrafted cotton wear', 'https://www.pitaribypriya.com/', 'pitari', 'pitaribypriya', '#7B3FA0', 5),
  p('p6', 'The Hide Master', 'Handmade leather goods', 'https://www.thehidemaster.com/', 'hidemaster', 'thehidemaster', '#C26A1A', 6),
];

export const seedThemes: Theme[] = [
  { id: 't1', slug: 'snitch', name: 'Snitch', subtitle: 'Shopify 2.0 theme', customers_label: '75+ customers', likes: 128, logo_text: 'S',
    logo_bg: '#111111', logo_fg: '#F5E14B', fade: '#F2F2F0', ink: '#111111', preview_image: null, demo_url: null, live_stores: [], sort: 1, published: true },
  { id: 't2', slug: 'garage', name: 'Indian Garage', subtitle: 'Shopify 2.0 theme', customers_label: '75+ customers', likes: 96, logo_text: 'IG',
    logo_bg: '#1D2A44', logo_fg: '#F6F1EA', fade: '#F6F1EA', ink: '#1D2A44', preview_image: null, demo_url: null, live_stores: [], sort: 2, published: true },
];

// No fake testimonials: the section stays hidden until real ones are added in /admin.
export const seedReviews: Review[] = [];

export const seedJobs: Job[] = [
  { id: 'j1', slug: 'shopify-developer', title: 'Shopify developer', summary: 'Liquid, theme development, apps', type: 'Full-time or freelance', location: 'Remote (India)',
    description: 'Build and maintain custom Shopify and Shopify Plus themes for fashion and D2C brands. Strong Liquid, JavaScript and CSS. Experience with Online Store 2.0 sections, app integrations and Core Web Vitals.', sort: 1, published: true },
  { id: 'j2', slug: 'react-native-developer', title: 'React / React Native developer', summary: 'Web apps and mobile apps', type: 'Full-time or freelance', location: 'Remote (India)',
    description: 'Build React web apps and React Native (Expo) mobile apps for our clients. TypeScript, Node.js APIs and app store releases.', sort: 2, published: true },
  { id: 'j3', slug: 'ui-ux-designer', title: 'UI / UX designer', summary: 'Stores, apps and brand identity', type: 'Full-time or freelance', location: 'Remote (India)',
    description: 'Design e-commerce stores, app screens and brand identities in Figma. A strong portfolio of shipped work matters more than years.', sort: 3, published: true },
  { id: 'j4', slug: 'performance-marketer', title: 'Performance marketer', summary: 'Meta and Google ads, analytics', type: 'Freelance', location: 'Remote',
    description: 'Plan and run Meta and Google ad campaigns for D2C brands, with clean tracking and weekly reporting.', sort: 4, published: true },
];
