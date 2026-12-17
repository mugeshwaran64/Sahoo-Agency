import '@/styles/site.css';
import '@/styles/about.css';
import page from '@/content/page-about';
import SitePage from '@/components/SitePage';
import { getInstaPosts, getSettings } from '@/lib/data';
import InstaReel from '@/components/InstaReel';
import { fill } from '@/lib/render';
import { pageMetadata } from '@/lib/seo';

export const revalidate = 300;

export const generateMetadata = () => pageMetadata('/about', {
  title: 'About SAHOO Ventures | Shopify & Brand Studio, Bengaluru',
  description: 'Bengaluru studio building Shopify stores, apps and brands for founders in India and abroad. Fixed price in writing, you own everything, 30 days free support.',
});

export default async function AboutPage() {
  const [s, posts] = await Promise.all([getSettings(), getInstaPosts()]);
  // Instagram sits between the page content and the closing call-to-action section
  const html = fill(page.main, s), cut = html.lastIndexOf('<section');
  const body = html.slice(0, cut), cta = html.slice(cut);
  return (
    <SitePage active="/about" script={posts.length ? '/js/insta.js' : undefined}>
      <div className="pg-about">
        <div style={{ display: 'contents' }} dangerouslySetInnerHTML={{ __html: body }} />
        <InstaReel posts={posts} s={s} />
        <div style={{ display: 'contents' }} dangerouslySetInnerHTML={{ __html: cta }} />
      </div>
    </SitePage>
  );
}
