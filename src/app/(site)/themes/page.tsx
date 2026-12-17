import '@/styles/site.css';
import '@/styles/themes.css';
import page from '@/content/page-themes';
import SitePage from '@/components/SitePage';
import { getSettings, getThemes } from '@/lib/data';
import { fill, themeCards, themeTemplates } from '@/lib/render';
import { pageMetadata } from '@/lib/seo';

export const revalidate = 300;

export const generateMetadata = () => pageMetadata('/themes', {
  title: 'Premium Shopify Themes for Fashion Brands | SAHOO Ventures',
  description: 'Shopify 2.0 fashion themes tested on real stores. Preview them live on desktop and mobile, and we set them up with your brand.',
});

export default async function ThemesPage() {
  const [s, themes] = await Promise.all([getSettings(), getThemes()]);
  const html = fill(page.main, s, { themes: themeCards(themes), themetpl: themeTemplates(themes) });
  const names = Object.fromEntries(themes.map((t) => [t.slug, t.name]));
  return <SitePage active="/themes" html={html} script="/js/themes.js" themeNames={names} />;
}
