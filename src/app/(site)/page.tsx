import '@/styles/index.css';
import page from '@/content/page-index';
import SitePage from '@/components/SitePage';
import { getProjects, getReviews, getSettings } from '@/lib/data';
import { fill, removeSection, reviewCards, workCards, workDots } from '@/lib/render';
import { pageMetadata } from '@/lib/seo';

export const revalidate = 300;

export const generateMetadata = () => pageMetadata('/', {
  title: 'SAHOO Ventures | Shopify, Brand & Growth Studio in Bengaluru',
  description: 'Shopify stores, brand identities, apps and ads, built under one roof for founders who want more than a template. 85+ stores launched. Fixed price, in writing.',
});

export default async function Home() {
  const [s, projects, reviews] = await Promise.all([getSettings(), getProjects(), getReviews()]);
  let html = fill(page.main, s, { work: workCards(projects), workdots: workDots(projects.length), reviews: reviewCards(reviews) })
    .replace('{{WORK_N}}', String(projects.length));
  if (!reviews.length) html = removeSection(html, 'reviews');
  if (!projects.length) html = removeSection(html, 'work');
  return <SitePage html={html} script="/js/index.js" />;
}
