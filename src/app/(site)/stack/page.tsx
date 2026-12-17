import '@/styles/site.css';
import '@/styles/stack.css';
import page from '@/content/page-stack';
import SitePage from '@/components/SitePage';
import { getSettings } from '@/lib/data';
import { fill } from '@/lib/render';
import { pageMetadata } from '@/lib/seo';

export const revalidate = 300;

export const generateMetadata = () => pageMetadata('/stack', {
  title: 'Shopify vs WooCommerce vs Custom Build | SAHOO Ventures',
  description: 'Compare Shopify, WooCommerce and a custom build in plain words. Answer 3 questions and get an honest recommendation for your online store.',
});

export default async function StackPage() {
  const s = await getSettings();
  return <SitePage active="/stack" html={`<div class="pg-stack">` + fill(page.main, s) + '</div>'} script="/js/stack.js" />;
}
