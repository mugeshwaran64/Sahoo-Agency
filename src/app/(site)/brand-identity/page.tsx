import '@/styles/site.css';
import '@/styles/brand.css';
import page from '@/content/page-brand';
import SitePage from '@/components/SitePage';
import { getSettings } from '@/lib/data';
import { fill } from '@/lib/render';
import { pageMetadata } from '@/lib/seo';

export const revalidate = 300;

export const generateMetadata = () => pageMetadata('/brand-identity', {
  title: 'Brand Identity Design | Logo & Packaging | SAHOO Ventures',
  description: 'Logo design, colour palette, typography, packaging, labels, social kits and brand guidelines for D2C and fashion brands, by SAHOO Ventures.',
});

export default async function BrandPage() {
  const s = await getSettings();
  return <SitePage active="/brand-identity" html={`<div class="pg-brand">` + fill(page.main, s) + '</div>'} />;
}
