import '@/styles/site.css';
import '@/styles/stack.css';
import page from '@/content/page-stack';
import SitePage from '@/components/SitePage';
import { applyEdits } from '@/lib/content-edit';
import { getEdits, getSettings } from '@/lib/data';
import { fill } from '@/lib/render';
import { pageMetadata } from '@/lib/seo';
import { pageSeo } from '@/lib/edit-pages';

export const revalidate = 300;

export const generateMetadata = () => pageMetadata('/stack', pageSeo('/stack'));

export default async function StackPage() {
  const [s, e] = await Promise.all([getSettings(), getEdits('/stack')]);
  return <SitePage active="/stack" html={`<div class="pg-stack">` + fill(applyEdits(page.main, e), s) + '</div>'} script="/js/stack.js" />;
}
