import type { MetadataRoute } from 'next';
import { getJobs, getSettings } from '@/lib/data';

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [s, jobs] = await Promise.all([getSettings(), getJobs()]);
  const base = s.site_url.replace(/\/$/, '');
  const now = new Date();
  const pages: [string, number, MetadataRoute.Sitemap[number]['changeFrequency']][] = [
    ['/', 1, 'weekly'], ['/services', 0.9, 'monthly'], ['/contact', 0.7, 'yearly'], ['/products', 0.8, 'monthly'], ['/themes', 0.8, 'weekly'], ['/brand-identity', 0.8, 'monthly'],
    ['/stack', 0.7, 'monthly'], ['/about', 0.6, 'monthly'], ['/careers', 0.5, 'weekly'], ['/privacy', 0.2, 'yearly'], ['/terms', 0.2, 'yearly'],
  ];
  return [
    ...pages.map(([p, priority, changeFrequency]) => ({ url: `${base}${p}`, lastModified: now, changeFrequency, priority })),
    ...jobs.map((j) => ({ url: `${base}/careers/${j.slug}`, lastModified: now, changeFrequency: 'weekly' as const, priority: 0.4 })),
  ];
}
