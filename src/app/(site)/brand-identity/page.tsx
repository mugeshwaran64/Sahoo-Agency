import '@/styles/site.css';
import '@/styles/brand.css';
import page from '@/content/page-brand';
import SitePage from '@/components/SitePage';
import { applyEdits } from '@/lib/content-edit';
import { getEdits, getSettings } from '@/lib/data';
import { fill } from '@/lib/render';
import { pageMetadata } from '@/lib/seo';
import { pageSeo } from '@/lib/edit-pages';

export const revalidate = 300;

export const generateMetadata = () => pageMetadata('/brand-identity', pageSeo('/brand-identity'));

export default async function BrandPage() {
  const [s, e] = await Promise.all([getSettings(), getEdits('/brand-identity')]);
  return <SitePage active="/brand-identity" html={`<div class="pg-brand">` + fill(applyEdits(page.main, e), s) + '</div>'} />;
}
