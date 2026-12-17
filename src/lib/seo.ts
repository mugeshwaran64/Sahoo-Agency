import type { Metadata } from 'next';
import { getSettings, getPageSeo } from './data';

type Defaults = { title: string; description: string };

/** Page metadata: dashboard overrides (page_seo) win over page defaults, which win over site defaults. */
export async function pageMetadata(path: string, d: Defaults): Promise<Metadata> {
  const [s, seo] = await Promise.all([getSettings(), getPageSeo(path)]);
  const title = seo?.title || d.title;
  const description = seo?.description || d.description;
  const image = seo?.og_image || s.og_image || '/og.png';
  return {
    title: { absolute: title },
    description,
    alternates: { canonical: path },
    openGraph: { type: 'website', url: path, siteName: s.brand_name, title, description, images: [{ url: image, width: 1200, height: 630 }], locale: 'en_IN' },
    twitter: { card: 'summary_large_image', title, description, images: [image] },
  };
}
