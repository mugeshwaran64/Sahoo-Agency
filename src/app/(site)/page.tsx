import '@/styles/index.css';
import page from '@/content/page-index';
import SitePage from '@/components/SitePage';
import { applyEdits } from '@/lib/content-edit';
import { getEdits, getProjects, getReviews, getSettings } from '@/lib/data';
import { fill, removeSection, reviewCards, workCards, workDots } from '@/lib/render';
import { pageMetadata } from '@/lib/seo';
import { pageSeo } from '@/lib/edit-pages';

export const revalidate = 300;

export const generateMetadata = () => pageMetadata('/', pageSeo('/'));

export default async function Home() {
  const [s, projects, reviews, e] = await Promise.all([getSettings(), getProjects(), getReviews(), getEdits('/')]);
  let html = fill(applyEdits(page.main, e), s, { work: workCards(projects), workdots: workDots(projects.length), reviews: reviewCards(reviews) })
    .replace('{{WORK_N}}', String(projects.length));
  if (!reviews.length) html = removeSection(html, 'reviews');
  if (!projects.length) html = removeSection(html, 'work');
  return <SitePage html={html} script="/js/index.js" />;
}
