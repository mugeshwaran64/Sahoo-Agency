import '@/styles/site.css';
import '@/styles/products.css';
import page from '@/content/page-products';
import SitePage from '@/components/SitePage';
import { applyEdits } from '@/lib/content-edit';
import { getEdits, getSettings } from '@/lib/data';
import { fill } from '@/lib/render';
import { pageMetadata } from '@/lib/seo';
import { pageSeo } from '@/lib/edit-pages';

export const revalidate = 300;

export const generateMetadata = () => pageMetadata('/products', pageSeo('/products'));

export default async function ProductsPage() {
  const [s, e] = await Promise.all([getSettings(), getEdits('/products')]);
  return <SitePage active="/products" html={`<div class="pg-products">` + fill(applyEdits(page.main, e), s) + '</div>'} script="/js/products.js" />;
}
