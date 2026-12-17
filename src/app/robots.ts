import type { MetadataRoute } from 'next';
import { getSettings } from '@/lib/data';

export default async function robots(): Promise<MetadataRoute.Robots> {
  const s = await getSettings();
  const base = s.site_url.replace(/\/$/, '');
  return {
    rules: [{ userAgent: '*', allow: '/', disallow: ['/admin', '/api/'] }],
    sitemap: `${base}/sitemap.xml`,
    host: base,
  };
}
