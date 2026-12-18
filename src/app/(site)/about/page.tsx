import '@/styles/site.css';
import '@/styles/about.css';
import page from '@/content/page-about';
import SitePage from '@/components/SitePage';
import { applyEdits } from '@/lib/content-edit';
import { getEdits, getInstaPosts, getSettings } from '@/lib/data';
import InstaReel from '@/components/InstaReel';
import { fill } from '@/lib/render';
import { pageMetadata } from '@/lib/seo';
import { pageSeo } from '@/lib/edit-pages';

export const revalidate = 300;

export const generateMetadata = () => pageMetadata('/about', pageSeo('/about'));

export default async function AboutPage() {
  const [s, posts, e] = await Promise.all([getSettings(), getInstaPosts(), getEdits('/about')]);
  // Instagram sits between the page content and the closing call-to-action section
  const html = fill(applyEdits(page.main, e), s), cut = html.lastIndexOf('<section');
  const body = html.slice(0, cut), cta = html.slice(cut);
  return (
    <SitePage active="/about" script={posts.length ? '/js/insta.js' : undefined}>
      <div className="pg-about">
        <div style={{ display: 'contents' }} dangerouslySetInnerHTML={{ __html: body }} />
        <InstaReel posts={posts} s={s} e={e} />
        <div style={{ display: 'contents' }} dangerouslySetInnerHTML={{ __html: cta }} />
      </div>
    </SitePage>
  );
}
