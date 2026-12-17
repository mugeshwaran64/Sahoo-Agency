export type FieldType = 'text' | 'textarea' | 'url' | 'color' | 'number' | 'bool' | 'image' | 'stores' | 'slug';
export type Field = { name: string; label: string; type: FieldType; help?: string; required?: boolean; wide?: boolean };
export type Entity = {
  key: string; table: string; label: string; singular: string; pk?: string;
  list: { title: string; sub?: string; image?: string };
  order?: string; fields: Field[];
};

export const ENTITIES: Record<string, Entity> = {
  projects: {
    key: 'projects', table: 'projects', label: 'Work / Projects', singular: 'project', list: { title: 'name', sub: 'url', image: 'image_url' }, order: 'sort',
    fields: [
      { name: 'name', label: 'Store name', type: 'text', required: true },
      { name: 'category', label: 'Category', type: 'text', help: 'e.g. Kanjivaram silk sarees' },
      { name: 'url', label: 'Live store URL', type: 'url', required: true },
      { name: 'image_url', label: 'Screenshot (16:10)', type: 'image', required: true },
      { name: 'logo_url', label: 'Client logo', type: 'image' },
      { name: 'color', label: 'Accent colour', type: 'color' },
      { name: 'sort', label: 'Order', type: 'number' },
      { name: 'published', label: 'Show on website', type: 'bool' },
    ],
  },
  themes: {
    key: 'themes', table: 'themes', label: 'Shopify themes', singular: 'theme', list: { title: 'name', sub: 'customers_label', image: 'preview_image' }, order: 'sort',
    fields: [
      { name: 'name', label: 'Theme name', type: 'text', required: true },
      { name: 'slug', label: 'Slug', type: 'slug', required: true, help: 'lowercase-with-dashes, used in links' },
      { name: 'subtitle', label: 'Subtitle', type: 'text' },
      { name: 'customers_label', label: 'Customers label', type: 'text', help: 'e.g. 75+ customers' },
      { name: 'likes', label: 'Likes', type: 'number' },
      { name: 'preview_image', label: 'Preview image (tall storefront screenshot)', type: 'image' },
      { name: 'demo_url', label: 'Live demo URL', type: 'url', help: 'Opens when visitors click Live preview' },
      { name: 'live_stores', label: 'Live on (one per line: label | url)', type: 'stores', wide: true },
      { name: 'logo_text', label: 'Badge text', type: 'text' },
      { name: 'logo_bg', label: 'Badge background', type: 'color' },
      { name: 'logo_fg', label: 'Badge text colour', type: 'color' },
      { name: 'fade', label: 'Card background', type: 'color' },
      { name: 'ink', label: 'Card title colour', type: 'color' },
      { name: 'sort', label: 'Order', type: 'number' },
      { name: 'published', label: 'Show on website', type: 'bool' },
    ],
  },
  reviews: {
    key: 'reviews', table: 'reviews', label: 'Testimonials', singular: 'testimonial', list: { title: 'name', sub: 'role', image: 'avatar_url' }, order: 'sort',
    fields: [
      { name: 'name', label: 'Client name', type: 'text', required: true },
      { name: 'role', label: 'Role & brand', type: 'text', help: 'e.g. Founder, Prahla Silks' },
      { name: 'quote', label: 'Testimonial (their real words)', type: 'textarea', required: true, wide: true },
      { name: 'avatar_url', label: 'Photo or logo', type: 'image' },
      { name: 'rating', label: 'Stars (1–5)', type: 'number' },
      { name: 'featured', label: 'Featured (red card)', type: 'bool' },
      { name: 'sort', label: 'Order', type: 'number' },
      { name: 'published', label: 'Show on website', type: 'bool' },
    ],
  },
  jobs: {
    key: 'jobs', table: 'jobs', label: 'Careers / Jobs', singular: 'job', list: { title: 'title', sub: 'type' }, order: 'sort',
    fields: [
      { name: 'title', label: 'Role title', type: 'text', required: true },
      { name: 'slug', label: 'Slug', type: 'slug', required: true },
      { name: 'summary', label: 'One-line summary', type: 'text' },
      { name: 'type', label: 'Type', type: 'text', help: 'Full-time / Freelance' },
      { name: 'location', label: 'Location', type: 'text' },
      { name: 'description', label: 'Description', type: 'textarea', wide: true },
      { name: 'sort', label: 'Order', type: 'number' },
      { name: 'published', label: 'Open (show on website)', type: 'bool' },
    ],
  },
  instagram: {
    key: 'instagram', table: 'insta_posts', label: 'Instagram posts', singular: 'post', list: { title: 'caption', sub: 'link', image: 'image_url' }, order: 'sort',
    fields: [
      { name: 'image_url', label: 'Post image (4:5 portrait works best)', type: 'image', required: true },
      { name: 'link', label: 'Instagram post link', type: 'url', required: true, help: 'https://www.instagram.com/p/…' },
      { name: 'caption', label: 'Short caption (also used as image alt text)', type: 'text', wide: true },
      { name: 'sort', label: 'Order', type: 'number' },
      { name: 'published', label: 'Show on About page', type: 'bool' },
    ],
  },
  seo: {
    key: 'seo', table: 'page_seo', label: 'Page SEO', singular: 'page', pk: 'path', list: { title: 'path', sub: 'title' }, order: 'path',
    fields: [
      { name: 'path', label: 'Page path', type: 'text', required: true, help: '/, /about, /themes, /careers/shopify-developer …' },
      { name: 'title', label: 'SEO title (50–60 chars)', type: 'text', wide: true },
      { name: 'description', label: 'Meta description (140–160 chars)', type: 'textarea', wide: true },
      { name: 'og_image', label: 'Share image (1200×630)', type: 'image' },
    ],
  },
};

export const SITE_PATHS = ['/', '/services', '/contact', '/about', '/products', '/themes', '/brand-identity', '/stack', '/careers'];
