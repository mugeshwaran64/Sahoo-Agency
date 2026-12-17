import '@/styles/site.css';
import '@/styles/products.css';
import page from '@/content/page-products';
import SitePage from '@/components/SitePage';
import { getSettings } from '@/lib/data';
import { fill } from '@/lib/render';
import { pageMetadata } from '@/lib/seo';

export const revalidate = 300;

export const generateMetadata = () => pageMetadata('/products', {
  title: 'Fashion AI Studio | AI Model Photoshoots | SAHOO Ventures',
  description: 'Turn one garment photo into a ready-to-sell product: AI model photoshoots, product copy, SKUs, barcodes, labels and one-click Shopify publishing.',
});

export default async function ProductsPage() {
  const s = await getSettings();
  return <SitePage active="/products" html={`<div class="pg-products">` + fill(page.main, s) + '</div>'} script="/js/products.js" />;
}
