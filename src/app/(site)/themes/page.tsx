import '@/styles/site.css';
import '@/styles/themes.css';
import page from '@/content/page-themes';
import SitePage from '@/components/SitePage';
import { applyEdits } from '@/lib/content-edit';
import { getEdits, getSettings, getThemes } from '@/lib/data';
import { fill, themeCards, themeTemplates } from '@/lib/render';
import { pageMetadata } from '@/lib/seo';
import { pageSeo } from '@/lib/edit-pages';

export const revalidate = 300;

export const generateMetadata = () => pageMetadata('/themes', pageSeo('/themes'));

export default async function ThemesPage() {
  const [s, themes, e] = await Promise.all([getSettings(), getThemes(), getEdits('/themes')]);
  const html = fill(applyEdits(page.main, e), s, { themes: themeCards(themes), themetpl: themeTemplates(themes) });
  const names = Object.fromEntries(themes.map((t) => [t.slug, t.name]));
  return <SitePage active="/themes" html={html} script="/js/themes.js" themeNames={names} />;
}
